import {
  CODE_PATTERN,
  fetchRosterMeta,
  lookupEmployeeInGas,
} from '../../../src/shared/rosterEngine';

export async function onRequestPost(context: {request: Request}): Promise<Response> {
  let body: {codes?: unknown} = {};
  try {
    body = (await context.request.json()) as {codes?: unknown};
  } catch {
    return Response.json({ok: false, msg: 'Invalid JSON request body.'}, {status: 400});
  }

  const rawCodes: unknown[] = Array.isArray(body?.codes) ? body.codes : [];
  const cleanedCodes: string[] = Array.from(
    new Set(
      rawCodes
        .filter((c): c is string => typeof c === 'string')
        .map((c) => c.trim())
        .filter((c) => c.length > 0 && CODE_PATTERN.test(c)),
    ),
  ).slice(0, 10);

  if (cleanedCodes.length === 0) {
    return Response.json(
      {ok: false, msg: 'Provide at least one valid Employee Code.'},
      {status: 400},
    );
  }

  try {
    const meta = await fetchRosterMeta(false);
    const results = await Promise.all(
      cleanedCodes.map(async (code) => {
        const outcome = await lookupEmployeeInGas(code, meta);
        return {
          query: code,
          ...outcome,
        };
      }),
    );
    return Response.json(
      {ok: true, meta, results},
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
