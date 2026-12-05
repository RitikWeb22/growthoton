export async function GET(request: Request) {
	const url = new URL(request.url);
	const origin = url.origin;

	const content = `# Growthoton

> A local contractor directory and project inquiry platform.

## Pages
- [Contractors](${origin}/contractors): Search services, locations and published portfolios.
- [Project inquiries](${origin}/quote): Submit project requirements.
- [Digital marketing](${origin}/marketing): Inquire about marketing support.
`;

	return new Response(content, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
}
