import { ChevronLeft, ChevronRight, Store } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../../api/endpoints'
import { Button, EmptyState, ErrorMessage, Loading, PageHeader } from '../../components/ui'
import { useAsync } from '../../lib/useAsync'

export function CatalogPage() {
  const [page, setPage] = useState(0)
  const { data, error, loading } = useAsync(() => catalogApi.businesses(page, 12), [page])

  return (
    <div id="app-page-services" className="form" style={{ gap: 24 }}>
      <PageHeader title="Reservar un servicio" description="Elige un negocio para ver sus servicios y horarios disponibles." />
      <ErrorMessage error={error} />
      {loading && <Loading />}
      {data && data.items.length === 0 && (
        <EmptyState title="Aún no hay negocios disponibles" description={data.message ?? 'Vuelve más tarde.'} />
      )}
      {data && data.items.length > 0 && (
        <>
          <div id="app-business-list" className="catalog-grid">
            {data.items.map((business) => (
              <Link
                key={business.id}
                id={`app-business-card-${business.id}`}
                to={`/client/catalog/${business.id}`}
                className="card business-card"
                style={{ color: 'inherit', textDecoration: 'none' }}
              >
                <span className="stat-icon tone-primary" style={{ width: 40, height: 40 }}>
                  <Store size={20} />
                </span>
                <h3 className="business-name">{business.name}</h3>
                <span className="small" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                  Ver servicios →
                </span>
              </Link>
            ))}
          </div>
          {data.totalPages > 1 && (
            <div className="actions" style={{ justifyContent: 'center' }}>
              <Button id="app-catalog-prev" variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                <ChevronLeft size={16} /> Anterior
              </Button>
              <span className="muted small">
                Página {data.page + 1} de {data.totalPages}
              </span>
              <Button
                id="app-catalog-next"
                variant="secondary"
                size="sm"
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Siguiente <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
