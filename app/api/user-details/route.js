import { NextResponse } from 'next/server';

export async function GET() {
	try {
		const apiUrl = process.env.NEXT_PUBLIC_API_URL;
		const username = process.env.API_USERNAME;
		const password = process.env.API_PASSWORD;

		const response = await fetch(apiUrl, {
			headers: {
				Authorization: 'Basic ' + btoa(`${username}:${password}`),
			},
		});

		if (!response.ok) {
			return NextResponse.json(
				{ error: `API error: ${response.status}` },
				{ status: response.status }
			);
		}

		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		return NextResponse.json(
			{ error: 'Failed to fetch user details' },
			{ status: 500 }
		);
	}
}
