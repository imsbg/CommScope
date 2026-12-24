import {
  CODE_PATTERN,
  fetchRosterMeta,
  lookupEmployeeInGas,
} from '../../src/shared/rosterEngine';

export async function onRequestGet(context: {request: Request}): Promise<Response> {
  const url = new URL(context.request.url);
  const rawCode = (url.searchParams.get('code') || '').trim();

  if (!rawCode) {
    return Response.json(
      {ok: false, msg: 'Enter an Employee Code first.'},
      {status: 400},
    );
  }
  if (!CODE_PATTERN.test(rawCode)) {
    return Response.json(
      {
        ok: false,
        msg: 'Employee code contains invalid characters. Use letters, numbers, or hyphens.',
      },
      {status: 400},
    );
  }

  try {
    const meta = await fetchRosterMeta(false);
    const lookup = await lookupEmployeeInGas(rawCode, meta);
    if (!lookup.ok) {
      return Response.json({ok: false, msg: lookup.msg, meta}, {status: 404});
    }
    return Response.json(
      {ok: true, emp: lookup.emp, meta},
      {headers: {'Cache-Control': 'no-store'}},
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Could not reach the attendance source. Please try again.';
    return Response.json({ok: false, msg: message}, {status: 502});
  }
}
