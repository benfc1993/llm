async function main(query: string) {
  const res = await fetch("http://localhost:11235/md", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.CRAWL4AI_API_TOKEN}`,
    },
    body: JSON.stringify({
      url: query,
      f: "raw",
      browser_config: {
        type: "browserConfig",
        params: {
          browser_type: "firefox",
          enable_stealth: true,
          user_agent:
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36",
          text_mode: true,
        },
      },
    }),
  });
  console.log((await res.json()).markdown);
}
main("https://www.Nextjs.org");
