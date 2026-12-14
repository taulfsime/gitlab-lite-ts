// the client against a stubbed fetch: no network, no token
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { Gitlab } from '../src/Gitlab.ts';

const URL_BASE = 'https://gitlab.example.com/api/v4';

type Call = { url: string; init: RequestInit };

// fetch answers each request with the next response; the calls are recorded
function stubFetch(...responses: (Response | Error)[]): Call[] {
  const calls: Call[] = [];
  mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = responses.shift();
    if (!next) throw new Error(`unexpected request ${url}`);
    if (next instanceof Error) throw next;
    return next;
  });
  return calls;
}

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), init);

const gitlab = () => new Gitlab('token', 'https://gitlab.example.com/');

beforeEach(() => mock.method(console, 'error', () => {}));
afterEach(() => mock.restoreAll());

describe('requests', () => {
  test('the URL is the API path under the GitLab URL, with the token', async () => {
    const calls = stubFetch(json({ id: 'abc' }));
    await gitlab().getMergeRequest(755, 12);
    assert.equal(calls[0].url, `${URL_BASE}/projects/755/merge_requests/12`);
    assert.equal(calls[0].init.method, 'GET');
    assert.equal(
      (calls[0].init.headers as Record<string, string>).Authorization,
      'Bearer token'
    );
  });

  test('a filter becomes the query, leaving out what is not set', async () => {
    const calls = stubFetch(json([]));
    await gitlab().getMergeRequests(755, {
      state: 'opened',
      draft: false,
      per_page: 5,
      author_id: undefined,
    });
    assert.equal(
      calls[0].url,
      `${URL_BASE}/projects/755/merge_requests?state=opened&draft=false&per_page=5`
    );
  });

  test('a sha with a slash (a branch) is encoded', async () => {
    const calls = stubFetch(json({ id: 'abc' }));
    await gitlab().getCommit(755, 'feature/x');
    assert.equal(
      calls[0].url,
      `${URL_BASE}/projects/755/repository/commits/feature%2Fx`
    );
  });

  test('a comment is sent as JSON', async () => {
    const calls = stubFetch(json({}, { status: 201 }));
    await gitlab().postCommentInMergeRequest(755, 12, 'hello');
    assert.equal(
      calls[0].url,
      `${URL_BASE}/projects/755/merge_requests/12/notes`
    );
    assert.equal(calls[0].init.method, 'POST');
    assert.equal(calls[0].init.body, JSON.stringify({ body: 'hello' }));
  });
});

describe('lists', () => {
  test('the items and the paging headers', async () => {
    stubFetch(
      json([{ id: 1 }, { id: 2 }], {
        headers: { 'X-Total-Pages': '3', 'X-Total': '25', 'X-Per-Page': '10' },
      })
    );
    assert.deepEqual(await gitlab().getPipelines(755, { sha: 'abc' }), {
      items: [{ id: 1 }, { id: 2 }],
      totalPages: 3,
      totalItems: 25,
      perPage: 10,
    });
  });

  for (const [name, response] of [
    ['an error response', json({ message: '404 Not Found' }, { status: 404 })],
    ['a network failure', new Error('offline')],
  ] as const) {
    test(`${name} is an empty list`, async () => {
      stubFetch(response);
      assert.deepEqual(await gitlab().getJobs(755, 1), {
        items: [],
        totalPages: 0,
        totalItems: 0,
        perPage: 0,
      });
    });
  }
});

describe('one item', () => {
  test('a commit', async () => {
    stubFetch(json({ id: 'ff87418f1ad5e2d7cabc72a3b367bae2c20ce23b' }));
    assert.equal(
      (await gitlab().getCommit(755, 'ff87418'))?.id,
      'ff87418f1ad5e2d7cabc72a3b367bae2c20ce23b'
    );
  });

  test('an artifact is its bytes', async () => {
    stubFetch(new Response('a: 1\n'));
    const artifact = await gitlab().getArtifact(755, 9, '/build/a.yml');
    assert.equal(new TextDecoder().decode(artifact!), 'a: 1\n');
  });

  // an error body is never handed back as the item
  for (const status of [401, 404]) {
    test(`HTTP ${status} is null`, async () => {
      const g = gitlab();
      const error = () => json({ message: `${status}` }, { status });
      stubFetch(error(), error(), error(), error());
      assert.equal(await g.getCommit(755, 'deadbee'), null);
      assert.equal(await g.getMergeRequest(755, 1), null);
      assert.equal(await g.getIssue(825, 1), null);
      assert.equal(await g.getArtifact(755, 9, 'a.yml'), null);
    });
  }

  test('a network failure is null', async () => {
    stubFetch(new Error('offline'));
    assert.equal(await gitlab().getCommit(755, 'deadbee'), null);
  });
});
