import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="detail-card">
      <h2>404 - 页面不存在</h2>
      <p className="empty-state" style={{ margin: 0 }}>
        您访问的路径不存在，请检查地址或返回首页。
      </p>
      <div>
        <Link className="btn-link" to="/">
          回到任务列表
        </Link>
      </div>
    </section>
  );
}
