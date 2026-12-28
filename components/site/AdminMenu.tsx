import { displayName } from '@/lib/admin/auth';
import type { Row } from '@/lib/admin/db';
import { avatar } from '@/lib/text';

/** Replaces the sign-in link in the top bar while an administrator is signed in. */
export default function AdminMenu({ admin, t, color }: { admin: Row; t: (key: string) => string; color: string }) {
  const name = displayName(admin);
  return (
    <div className="dropdown border-start ps-4">
      <button
        className="btn btn-link text-white text-decoration-none p-0 d-inline-flex align-items-center gap-2 dropdown-toggle top-header-user"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <img src={avatar(admin.avatar_path, name, color, '&size=128')} alt={name} width="24" height="24" className="rounded-circle" style={{ objectFit: 'cover' }} />
        <span className="fw-semibold">{name}</span>
      </button>
      <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 rounded-4 overflow-hidden">
        <li>
          <a className="dropdown-item py-2" href="/admin/dashboard">
            <i className="bi bi-speedometer2 me-2"></i>
            {` ${t('dashboard')} `}
          </a>
        </li>
        <li>
          <hr className="dropdown-divider my-0" />
        </li>
        <li>
          <form action="/admin/login/logout" method="post" className="m-0">
            <button type="submit" className="dropdown-item py-2 text-danger">
              <i className="bi bi-box-arrow-right me-2"></i>
              {` ${t('logout')} `}
            </button>
          </form>
        </li>
      </ul>
    </div>
  );
}
