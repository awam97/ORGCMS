import { Fragment } from 'react';
import { rows } from '@/lib/admin/db';
import { readFlash } from '@/lib/flash';
import { url } from '@/lib/text';
import Panel from '@/components/admin/Panel';
import { AddLink, PageAlert, PageHero, t } from '@/components/admin/parts';

export default async function Page() {
  const cities = await rows('SELECT * FROM cities ORDER BY sort_order, name');
  const flash = await readFlash();
  return (
    <Panel title={t('manage_cities')}>
      <PageHero icon="bi-geo-alt" title={t('manage_cities')} description={t('manage_cities_desc')}>
        <AddLink href="admin/cities/new" label={t('add_city')} />
      </PageHero>
      <PageAlert type="success" text={flash.success} />
      <div className="card border-0 shadow-sm rounded-5">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table admin-table align-middle mb-0">
              <thead>
                <tr>
                  <th>{t('city_name')}</th>
                  <th>{t('city_order')}</th>
                  <th>{t('status')}</th>
                  <th className="text-center">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {cities.map((city, i1) => (
                  <Fragment key={i1}>
                    <tr>
                      <td className="fw-semibold">{city.name}</td>
                      <td>{city.sort_order ?? 0}</td>
                      <td>
                        {city.is_active ? (
                          <>
                            <span className="badge bg-success-subtle text-success border border-success-subtle">{t('active')}</span>{' '}
                          </>
                        ) : (
                          <>
                            {' '}
                            <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">{t('inactive')}</span>
                          </>
                        )}
                      </td>
                      <td className="text-center">
                        <div className="d-inline-flex gap-2">
                          <a href={url('admin/cities/edit/' + city.id)} className="btn btn-soft-primary rounded-pill px-3 ajax-form">
                            {' '}
                            <i className="bi bi-pencil-square me-1"></i>
                            {` ${t('edit')} `}
                          </a>
                          <form action={url('admin/cities/delete/' + city.id)} method="post">
                            <button type="submit" className="btn btn-soft-danger rounded-pill px-3" data-confirm={t('confirm_delete')}>
                              {' '}
                              <i className="bi bi-trash me-1"></i>
                              {` ${t('delete')} `}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  </Fragment>
                ))}
                {cities.length === 0 ? (
                  <>
                    <tr>
                      <td colSpan={4} className="text-center py-5">
                        <div className="py-4">
                          <i className="bi bi-geo-alt display-4 text-light mb-3"></i>
                          <p className="text-muted mb-0">{t('no_cities')}</p>
                        </div>
                      </td>
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Panel>
  );
}
