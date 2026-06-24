const { beforeAll, describe, it } = require('@jest/globals');
const { request } = require('pactum');
const path = require('path');
const { spec } = require('../../patchPactum');

// API smoke test in the same shape as the reference Observability suite:
// a describe block, a beforeAll that configures shared request defaults from
// `browser.globals` (set in jest.setup.js), and `spec()` calls that assert on
// status / body. `spec` comes from patchPactum so each call is timed.
describe('JSONPlaceholder API smoke — public endpoints behave as expected', () => {
  beforeAll(async () => {
    // eslint-disable-next-line no-console
    console.info(`Running ${path.basename(__filename)}`);
    // Base URL + timeout are already set globally in jest.setup.js; demonstrate
    // adding a default header the same way the reference suite does.
    request.setDefaultHeaders('Accept', 'application/json');
  });

  describe('GET requests', () => {
    it('GET /posts/1 returns 200 with the expected post', async () => {
      await spec()
        .get('/posts/1')
        .expectStatus(200)
        .expectJsonLike({ id: 1, userId: 1 })
        .expectJsonSchema({
          type: 'object',
          required: ['id', 'userId', 'title', 'body'],
        });
    });

    it('GET /posts returns a non-empty list', async () => {
      await spec()
        .get('/posts')
        .expectStatus(200)
        .expect((ctx) => {
          if (!Array.isArray(ctx.res.json) || ctx.res.json.length === 0) {
            throw new Error('Expected a non-empty array of posts');
          }
        });
    });

    it('GET /users/1 returns 200 with a valid email', async () => {
      await spec()
        .get('/users/1')
        .expectStatus(200)
        // Pactum does regex matching for a field directly inside expectJsonLike.
        .expectJsonLike({ id: 1, email: /.+@.+\..+/ });
    });
  });

  describe('POST requests', () => {
    it('POST /posts creates a resource and echoes the body', async () => {
      await spec()
        .post('/posts')
        .withJson({ title: 'browserstack', body: 'demo', userId: 1 })
        .expectStatus(201)
        .expectJsonLike({ title: 'browserstack', body: 'demo', userId: 1 });
    });
  });
});
