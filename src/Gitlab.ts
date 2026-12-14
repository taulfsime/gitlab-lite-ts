export type gitlab_job_t = {
  id: number;
  status: 'success' | 'failed' | 'canceled' | 'skipped' | 'pending' | 'running';
  name: string;
  pipeline: {
    id: number;
    project_id: number;
    status: 'success';
    sha: string;
  };
  artifacts: {
    filename: string;
    size: number;
    file_format: string;
    file_type: string;
  };
};

type gitlab_filter_job_t = {
  id?: number;
  order_by?: 'id' | 'status' | 'ref' | 'updated_at' | 'user_id';
  sort?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
};

type gitlab_pipeline_source_t =
  | 'web'
  | 'merge_request_event'
  | 'api'
  | 'chat'
  | 'external'
  | 'external_pull_request_event'
  | 'ondemand_dast_scan'
  | 'ondemand_dast_validation'
  | 'parent_pipeline'
  | 'pipeline'
  | 'push'
  | 'schedule'
  | 'security_orchestration_policy'
  | 'trigger'
  | 'webide';

type gitlab_pipeline_status_t =
  | 'created'
  | 'waiting_for_resource'
  | 'preparing'
  | 'pending'
  | 'running'
  | 'success'
  | 'failed'
  | 'canceled'
  | 'skipped'
  | 'manual'
  | 'scheduled';

export type gitlab_pipeline_t = {
  id: number;
  status: gitlab_pipeline_status_t;
  source: gitlab_pipeline_source_t;
  sha: string;
  ref: string;
  project_id: number;
};

export type gitlab_commit_t = {
  id: string;
  short_id: string;
  title: string;
  message: string;
  author_name: string;
  author_email: string;
  authored_date: string;
  committer_name: string;
  committer_email: string;
  committed_date: string;
  created_at: string;
  parent_ids: string[];
  web_url: string;
};

type gitlab_filter_pipeline_t = {
  id?: number;
  order_by?: 'id' | 'status' | 'ref' | 'updated_at' | 'user_id'; // (default: id
  scope?: 'running' | 'pending' | 'finished' | 'branches' | 'tags';
  sort?: 'asc' | 'desc'; // (default: desc)
  source?: gitlab_pipeline_source_t;
  status?: gitlab_pipeline_status_t;
  ref?: string;
  per_page?: number;
  page?: number;
  sha?: string;
};

type gitlab_filter_merge_request_t = {
  state?: gitlab_merge_request_state_t;
  order_by?: 'created_at' | 'updated_at';
  sort?: 'asc' | 'desc';
  scope?:
    | 'created_by_me'
    | 'assigned_to_me'
    | 'all'
    | 'created-by-me'
    | 'assigned-to-me';
  author_id?: number;
  assignee_id?: number;
  reviewer_id?: number;
  labels?: string;
  milestone?: string;
  search?: string;
  source_branch?: string;
  target_branch?: string;
  draft?: boolean;
  wip?: 'yes' | 'no';
  per_page?: number;
  page?: number;
};

type gitlab_filter_issue_t = {
  state?: gitlab_issue_state_t;
  order_by?: 'created_at' | 'updated_at' | 'priority' | 'due_date';
  sort?: 'asc' | 'desc';
  scope?:
    | 'created_by_me'
    | 'assigned_to_me'
    | 'all'
    | 'created-by-me'
    | 'assigned-to-me';
  author_id?: number;
  assignee_id?: number;
  labels?: string;
  milestone?: string;
  search?: string;
  confidential?: boolean;
  issue_type?: 'issue' | 'incident' | 'test_case';
  per_page?: number;
  page?: number;
};

type gitlab_merge_request_state_t = 'opened' | 'closed' | 'locked' | 'merged';

export type gitlab_merge_request_t = {
  id: number;
  iid: number;
  title: string;
  description: string;
  state: gitlab_merge_request_state_t;
  created_at: string;
  updated_at: string;
  merged_at: string | null;
  closed_at: string | null;
  target_branch: string;
  source_branch: string;
  author: gitlab_author_t;
  assignees: gitlab_author_t[];
  reviewers: gitlab_author_t[];
  project_id: number;
  draft: boolean;
  work_in_progress: boolean;
  sha: string;
  merge_status: string;
  web_url: string;
  labels: string[];
};

type gitlab_items_return_t<T> = {
  perPage: number;
  totalPages: number;
  totalItems: number;
  items: T[];
};

type gitlab_issue_state_t = 'opened' | 'closed';

export type gitlab_issue_t = {
  id: number;
  iid: number;
  project_id: number;
  title: string;
  description: string;
  state: gitlab_issue_state_t;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  labels: string[];
  author: gitlab_author_t;
  assignees: gitlab_author_t[];
  assignee: gitlab_author_t | null;
  web_url: string;
  time_stats: {
    time_estimate: number;
    total_time_spent: number;
    human_time_estimate: string | null;
    human_total_time_spent: string | null;
  };
  confidential: boolean;
  discussion_locked: boolean;
  issue_type: string;
  severity: string;
  due_date: string | null;
  milestone: {
    id: number;
    title: string;
    description: string;
    state: string;
    due_date: string | null;
  } | null;
};

type gitlab_author_t = {
  id: number;
  username: string;
  public_email: string;
  name: string;
  state: string;
  locked: boolean;
  avatar_url: string;
  web_url: string;
};

type gitlab_note_t = {
  id: number;
  type: string | null;
  body: string;
  author: gitlab_author_t;
  created_at: string;
  updated_at: string;
  system: boolean;
  noteable_id: number;
  noteable_type: string;
  project_id: number;
  resolvable: boolean;
  confidential: boolean;
  internal: boolean;
  imported: boolean;
  imported_from: string;
  noteable_iid: number;
  commands_changes: Record<string, unknown>;
};

//TODO: (k.todorov) By default, GET requests return 20 results at a time because the API results are paginated.

export class Gitlab {
  private token: string;
  private gitlabUrl: string;

  constructor(token: string, gitlabUrl: string) {
    this.token = token;
    this.gitlabUrl = gitlabUrl.replace(/\/+$/, '');
  }

  getPipelines(
    projectId: number,
    filter: gitlab_filter_pipeline_t = {}
  ): Promise<gitlab_items_return_t<gitlab_pipeline_t>> {
    const query = filterToQuery(filter);

    return this.requestItems<gitlab_pipeline_t>(
      `/projects/${projectId}/pipelines?${query}`
    );
  }

  getJobs(
    projectId: number,
    pipelineId?: number,
    filter: gitlab_filter_job_t = {}
  ): Promise<gitlab_items_return_t<gitlab_job_t>> {
    const query = filterToQuery(filter);

    const url = [
      `projects/${projectId}`,
      ...(typeof pipelineId === 'number' ? [`pipelines/${pipelineId}`] : []),
      'jobs',
    ].join('/');

    return this.requestItems<gitlab_job_t>(`${url}?${query}`);
  }

  // sha: a full or short sha, a branch or a tag; null when there is no such commit
  async getCommit(
    projectId: number,
    sha: string
  ): Promise<gitlab_commit_t | null> {
    const resp = await this.doRequest(
      `/projects/${projectId}/repository/commits/${encodeURIComponent(sha)}`
    );

    if (!resp) {
      console.error(`Error fetching commit ${sha}`);
      return null;
    }

    return resp.json();
  }

  getMergeRequests(
    projectId: number,
    filter: gitlab_filter_merge_request_t = {}
  ): Promise<gitlab_items_return_t<gitlab_merge_request_t>> {
    const query = filterToQuery(filter);

    return this.requestItems<gitlab_merge_request_t>(
      `/projects/${projectId}/merge_requests?${query}`
    );
  }

  async getMergeRequest(
    projectId: number,
    mergeRequestIId: number
  ): Promise<gitlab_merge_request_t | null> {
    const resp = await this.doRequest(
      `/projects/${projectId}/merge_requests/${mergeRequestIId}`
    );

    if (!resp) {
      console.error(`Error fetching merge request ${mergeRequestIId}`);
      return null;
    }

    return resp.json();
  }

  listPipelinesByMergeRequest(
    projectId: number,
    mergeRequestIId: number,
    filter: gitlab_filter_pipeline_t = {}
  ): Promise<gitlab_items_return_t<gitlab_pipeline_t>> {
    const query = filterToQuery(filter);

    return this.requestItems<gitlab_pipeline_t>(
      `/projects/${projectId}/merge_requests/${mergeRequestIId}/pipelines?${query}`
    );
  }

  async postCommentInMergeRequest(
    projectId: number,
    mergeRequestIId: number,
    body: string
  ): Promise<void> {
    await this.doRequest(
      `/projects/${projectId}/merge_requests/${mergeRequestIId}/notes`,
      'POST',
      { body }
    );
  }

  async getAllCommentsInMergeRequest(
    projectId: number,
    mergeRequestIId: number,
    filter: {
      sort?: 'asc' | 'desc';
      order_by?: 'created_at' | 'updated_at';
    } = {}
  ): Promise<gitlab_items_return_t<gitlab_note_t>> {
    const query = filterToQuery(filter);

    return this.requestItems<gitlab_note_t>(
      `/projects/${projectId}/merge_requests/${mergeRequestIId}/notes?${query}`
    );
  }

  async updateCommentInMergeRequest(
    projectId: number,
    mergeRequestIId: number,
    noteId: number,
    body: string
  ): Promise<void> {
    await this.doRequest(
      `/projects/${projectId}/merge_requests/${mergeRequestIId}/notes/${noteId}`,
      'PUT',
      { body }
    );
  }

  getIssues(
    projectId: number,
    filter: gitlab_filter_issue_t = {}
  ): Promise<gitlab_items_return_t<gitlab_issue_t>> {
    const query = filterToQuery(filter);

    return this.requestItems<gitlab_issue_t>(
      `/projects/${projectId}/issues?${query}`
    );
  }

  async getIssue(
    projectId: number,
    issueIId: number
  ): Promise<gitlab_issue_t | null> {
    const resp = await this.doRequest(
      `/projects/${projectId}/issues/${issueIId}`
    );

    if (!resp) {
      console.error(`Error fetching issue ${issueIId}`);
      return null;
    }

    return resp.json();
  }

  async getArtifact(
    projectId: number,
    jobId: number,
    path: string
  ): Promise<ArrayBuffer | null> {
    path = formatPath(path);
    const resp = await this.doRequest(
      `/projects/${projectId}/jobs/${jobId}/artifacts/${path}`
    );

    if (!resp) {
      console.error(`Error fetching artifact "${path}"`);
      return null;
    }

    return resp.arrayBuffer();
  }

  private async requestItems<T = any>(
    path: string
  ): Promise<gitlab_items_return_t<T>> {
    const resp = await this.doRequest(path);

    if (!resp) {
      return {
        items: [],
        totalPages: 0,
        totalItems: 0,
        perPage: 0,
      };
    }

    const items = await resp.json();
    const totalPages = resp.headers.get('X-Total-Pages');
    const totalItems = resp.headers.get('X-Total');
    const perPage = resp.headers.get('X-Per-Page');

    return {
      items,
      totalPages: parseInt(totalPages!),
      totalItems: parseInt(totalItems!),
      perPage: parseInt(perPage!),
    };
  }

  private async doRequest(
    path: string,
    method: 'GET' | 'POST' | 'PUT' = 'GET',
    body?: any
  ): Promise<Response | null> {
    path = formatPath(path);
    const params = {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    };

    try {
      const result = await fetch(
        [this.gitlabUrl, 'api/v4', path].join('/'),
        params
      );

      // an error response (404, 401, ...) is no data: callers get null
      if (!result.ok) {
        console.error(`Error fetching data: HTTP ${result.status} ${path}`);
        return null;
      }

      return result;
    } catch (error) {
      console.error('Error fetching data:', error);
    }

    return null;
  }
}

function formatPath(path: string): string {
  return path.replace(/^\/+/, '');
}

function filterToQuery(
  filter: Record<string, string | number | boolean | undefined>
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(filter)) {
    if (typeof value !== 'undefined') {
      query.set(key, String(value));
    }
  }

  return query.toString();
}
