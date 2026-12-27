export function sendSuccess(
  res,
  { status = 200, message = null, data = null, meta = null },
) {
  const body = { success: true };

  if (message) body.message = message;
  if (data) body.data = data;
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}
