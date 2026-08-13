const express = require('express');
const Endpoint = require('../models/Endpoint');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Every route in this file is scoped to the signed-in user.
router.use(requireAuth);

/**
 * The dashboard sends the response body as the raw text typed into the textarea.
 * Parse it here so a syntax error comes back as a readable 400 instead of a crash.
 * An already-parsed object/array is accepted too, which makes the API easy to curl.
 */
function parsePayload(raw) {
  if (raw === undefined || raw === null || raw === '') {
    return { error: 'jsonPayload is required' };
  }
  if (typeof raw !== 'string') {
    return { value: raw };
  }
  try {
    return { value: JSON.parse(raw) };
  } catch (err) {
    return { error: `Response body is not valid JSON — ${err.message}` };
  }
}

/** Mongoose validation / duplicate-key errors -> friendly 400s. */
function toHttpError(err) {
  if (err.code === 11000) {
    return { status: 409, body: { error: 'You already have an endpoint on that path' } };
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join('; ');
    return { status: 400, body: { error: message } };
  }
  return null;
}

// GET /api/endpoints — every endpoint owned by the caller, newest first.
router.get('/', async (req, res, next) => {
  try {
    const endpoints = await Endpoint.find({ userId: req.user.uid }).sort({ createdAt: -1 }).lean();
    res.json(endpoints);
  } catch (err) {
    next(err);
  }
});

// GET /api/endpoints/:id — a single endpoint, for the edit form.
router.get('/:id', async (req, res, next) => {
  try {
    const endpoint = await Endpoint.findOne({ _id: req.params.id, userId: req.user.uid }).lean();
    if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });
    res.json(endpoint);
  } catch (err) {
    next(err);
  }
});

// POST /api/endpoints — create a new mock endpoint.
router.post('/', async (req, res, next) => {
  const { endpointPath, statusCode } = req.body;
  const { value, error } = parsePayload(req.body.jsonPayload);

  if (error) return res.status(400).json({ error });
  if (!endpointPath) return res.status(400).json({ error: 'endpointPath is required' });

  try {
    const endpoint = await Endpoint.create({
      userId: req.user.uid,
      endpointPath,
      jsonPayload: value,
      ...(statusCode ? { statusCode: Number(statusCode) } : {}),
    });
    res.status(201).json(endpoint);
  } catch (err) {
    const mapped = toHttpError(err);
    if (mapped) return res.status(mapped.status).json(mapped.body);
    next(err);
  }
});

// PUT /api/endpoints/:id — edit the path, body or status code.
router.put('/:id', async (req, res, next) => {
  const update = {};

  if (req.body.endpointPath !== undefined) update.endpointPath = req.body.endpointPath;
  if (req.body.statusCode !== undefined) update.statusCode = Number(req.body.statusCode);

  if (req.body.jsonPayload !== undefined) {
    const { value, error } = parsePayload(req.body.jsonPayload);
    if (error) return res.status(400).json({ error });
    update.jsonPayload = value;
  }

  try {
    const endpoint = await Endpoint.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.uid },
      update,
      { new: true, runValidators: true }
    );
    if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });
    res.json(endpoint);
  } catch (err) {
    const mapped = toHttpError(err);
    if (mapped) return res.status(mapped.status).json(mapped.body);
    next(err);
  }
});

// DELETE /api/endpoints/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const endpoint = await Endpoint.findOneAndDelete({ _id: req.params.id, userId: req.user.uid });
    if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
