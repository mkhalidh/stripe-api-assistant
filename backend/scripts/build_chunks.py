"""Filters Stripe's OpenAPI spec down to a curated subset (Payments, Customers,
Subscriptions) and writes one text chunk per endpoint operation and per
referenced schema to backend/data/processed/stripe_subset_chunks.jsonl.

Pure local JSON parsing - no network/API calls, safe to re-run repeatedly.
"""

import json
import re
from pathlib import Path
from typing import Any

RAW_SPEC_PATH = Path(__file__).resolve().parent.parent / "data" / "raw" / "spec3.json"
OUTPUT_PATH = Path(__file__).resolve().parent.parent / "data" / "processed" / "stripe_subset_chunks.jsonl"

HTTP_METHODS = {"get", "post", "put", "patch", "delete"}

PATH_PREFIXES = [
    "/v1/payment_intents",
    "/v1/charges",
    "/v1/refunds",
    "/v1/payment_methods",
    "/v1/customers",
    "/v1/subscriptions",
    "/v1/subscription_items",
    "/v1/subscription_schedules",
]


def strip_html(text: str | None) -> str:
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", "", text)
    text = text.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"')
    return re.sub(r"\s+", " ", text).strip()


def collect_refs(node: Any, refs: set[str]) -> None:
    """Recursively walk an arbitrary spec fragment, collecting schema names
    referenced via '$ref': '#/components/schemas/<name>'."""
    if isinstance(node, dict):
        ref = node.get("$ref")
        if isinstance(ref, str) and ref.startswith("#/components/schemas/"):
            refs.add(ref.removeprefix("#/components/schemas/"))
        for value in node.values():
            collect_refs(value, refs)
    elif isinstance(node, list):
        for item in node:
            collect_refs(item, refs)


def describe_property_type(prop_schema: dict) -> str:
    if "$ref" in prop_schema:
        return prop_schema["$ref"].removeprefix("#/components/schemas/")
    if "anyOf" in prop_schema or "oneOf" in prop_schema:
        options = prop_schema.get("anyOf") or prop_schema.get("oneOf")
        return " | ".join(describe_property_type(o) for o in options)
    prop_type = prop_schema.get("type", "any")
    if prop_type == "array":
        item_type = describe_property_type(prop_schema.get("items", {}))
        return f"array[{item_type}]"
    return prop_type


def format_properties(properties: dict) -> list[str]:
    lines = []
    for name, prop_schema in properties.items():
        prop_type = describe_property_type(prop_schema)
        desc = strip_html(prop_schema.get("description"))[:200]
        line = f"- {name} ({prop_type})"
        if desc:
            line += f": {desc}"
        lines.append(line)
    return lines


def get_request_body_schema(operation: dict) -> dict | None:
    content = operation.get("requestBody", {}).get("content", {})
    for media_type in ("application/x-www-form-urlencoded", "application/json"):
        if media_type in content:
            return content[media_type].get("schema")
    return None


def get_success_response_schema(operation: dict) -> dict | None:
    responses = operation.get("responses", {})
    for status in ("200", "201"):
        response = responses.get(status)
        if response:
            return response.get("content", {}).get("application/json", {}).get("schema")
    return None


def build_endpoint_chunks(spec: dict) -> tuple[list[dict], set[str]]:
    chunks = []
    referenced_schemas: set[str] = set()

    for path, path_item in spec.get("paths", {}).items():
        if not any(path.startswith(prefix) for prefix in PATH_PREFIXES):
            continue

        for method, operation in path_item.items():
            if method not in HTTP_METHODS:
                continue

            summary = operation.get("summary", "")
            description = strip_html(operation.get("description"))
            operation_id = operation.get("operationId", "")

            lines = [f"{method.upper()} {path}", summary]
            if description:
                lines.append(description)

            path_params = [p for p in operation.get("parameters", []) if p.get("in") == "path"]
            query_params = [p for p in operation.get("parameters", []) if p.get("in") == "query"]

            if path_params:
                lines.append("\nPath parameters:")
                for p in path_params:
                    lines.append(f"- {p['name']}: {strip_html(p.get('description'))}")

            if query_params:
                lines.append("\nQuery parameters:")
                for p in query_params[:15]:
                    lines.append(f"- {p['name']}: {strip_html(p.get('description'))[:150]}")

            request_schema = get_request_body_schema(operation)
            if request_schema:
                collect_refs(request_schema, referenced_schemas)
                properties = request_schema.get("properties", {})
                if properties:
                    lines.append("\nRequest body parameters:")
                    lines.extend(format_properties(properties)[:25])

            response_schema = get_success_response_schema(operation)
            if response_schema:
                collect_refs(response_schema, referenced_schemas)
                if "$ref" in response_schema:
                    lines.append(f"\nReturns: {response_schema['$ref'].removeprefix('#/components/schemas/')} object")

            chunks.append(
                {
                    "id": f"endpoint:{method}:{path}",
                    "text": "\n".join(lines),
                    "metadata": {
                        "type": "endpoint",
                        "path": path,
                        "method": method.upper(),
                        "operation_id": operation_id,
                        "summary": summary,
                    },
                }
            )

    return chunks, referenced_schemas


# Stripe's schemas are highly interconnected via oneOf/anyOf polymorphism
# (e.g. payment_method_details alone fans out to 60+ per-payment-type variants).
# An unbounded transitive closure balloons to nearly the entire spec (~1000
# schemas), which defeats the point of subsetting. Capping at 1 hop keeps
# directly useful sub-objects (address, discount, shipping, ...) without
# cascading into exotic payment-method-type trees.
MAX_SCHEMA_DEPTH = 1


def resolve_transitive_schemas(spec: dict, initial_refs: set[str], max_depth: int = MAX_SCHEMA_DEPTH) -> dict[str, dict]:
    all_schemas = spec.get("components", {}).get("schemas", {})
    resolved: dict[str, dict] = {}
    queue: list[tuple[str, int]] = [(name, 0) for name in initial_refs]

    while queue:
        name, depth = queue.pop()
        if name in resolved or name not in all_schemas or depth > max_depth:
            continue
        schema = all_schemas[name]
        resolved[name] = schema

        if depth < max_depth:
            nested_refs: set[str] = set()
            collect_refs(schema, nested_refs)
            for nested in nested_refs:
                if nested not in resolved:
                    queue.append((nested, depth + 1))

    return resolved


def build_schema_chunks(schemas: dict[str, dict]) -> list[dict]:
    chunks = []
    for name, schema in schemas.items():
        description = strip_html(schema.get("description"))[:400]
        properties = schema.get("properties", {})

        lines = [f"Object: {name}"]
        if description:
            lines.append(description)
        if properties:
            lines.append("\nFields:")
            lines.extend(format_properties(properties)[:30])

        chunks.append(
            {
                "id": f"schema:{name}",
                "text": "\n".join(lines),
                "metadata": {
                    "type": "schema",
                    "schema_name": name,
                },
            }
        )
    return chunks


def main() -> None:
    spec = json.loads(RAW_SPEC_PATH.read_text(encoding="utf-8"))

    endpoint_chunks, referenced_schemas = build_endpoint_chunks(spec)
    print(f"Endpoint chunks: {len(endpoint_chunks)}")
    print(f"Directly referenced schemas: {len(referenced_schemas)}")

    resolved_schemas = resolve_transitive_schemas(spec, referenced_schemas)
    print(f"Transitively resolved schemas: {len(resolved_schemas)}")

    schema_chunks = build_schema_chunks(resolved_schemas)

    all_chunks = endpoint_chunks + schema_chunks
    print(f"Total chunks: {len(all_chunks)}")

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        for chunk in all_chunks:
            f.write(json.dumps(chunk) + "\n")

    print(f"Wrote {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
