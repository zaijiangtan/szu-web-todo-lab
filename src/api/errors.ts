export type ApiErrorKind = 'network' | 'http' | 'business' | 'data';

export interface ApiErrorOptions {
  kind: ApiErrorKind;
  message: string;
  status?: number;
  code?: number;
  isTimeout?: boolean;
  isAborted?: boolean;
  cause?: unknown;
}

/**
 * 统一 API 错误类型：明确区分 network / http / business / data 四类错误，
 * 并通过 isTimeout / isAborted 区分超时与生命周期取消。
 */
export class ApiError extends Error {
  public readonly kind: ApiErrorKind;
  public readonly status?: number;
  public readonly code?: number;
  public readonly isTimeout: boolean;
  public readonly isAborted: boolean;

  constructor(options: ApiErrorOptions) {
    super(options.message, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = options.kind;
    this.status = options.status;
    this.code = options.code;
    this.isTimeout = options.isTimeout ?? false;
    this.isAborted = options.isAborted ?? false;
  }
}

export function formatApiError(error: ApiError): string {
  switch (error.kind) {
    case 'network':
      return error.isTimeout
        ? `网络超时：${error.message}`
        : `网络错误：${error.message}`;
    case 'http':
      return `HTTP 错误 (${error.status ?? '未知'})：${error.message}`;
    case 'business':
      return `业务错误 (code=${error.code ?? '未知'})：${error.message}`;
    case 'data':
      return `数据校验失败：${error.message}`;
  }
}
