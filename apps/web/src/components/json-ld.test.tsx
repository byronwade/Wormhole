import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd } from "./json-ld";

describe("structured data", () => {
  it("preserves valid JSON while preventing embedded markup from closing the script", () => {
    const data = { "@context": "https://schema.org", name: "</script><script>alert(1)</script>" };
    const markup = renderToStaticMarkup(<JsonLd data={data} />);
    const contents = markup.slice(markup.indexOf(">") + 1, markup.lastIndexOf("</script>"));
    expect(contents).not.toContain("<");
    expect(JSON.parse(contents)).toEqual(data);
  });
});
