import {fetchRosterMeta} from '../../src/shared/rosterEngine';

export async function onRequestGet(context: {request: Request}): Promise<Response> {
  try {
    const url = new URL(context.request.url);
    const force = url.searchParams.get('refresh') === '1';
    const meta = await fetchRosterMeta(force);
    return Response.json(
      {ok: true, meta},
      {
        headers: {
          'Cache-Control': force ? 'no-store' : 'public, max-age=120',
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load roster metadata.';
    return Response.json({ok: false, msg: message}, {status: 502});
  }
}
