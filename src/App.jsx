import { mdiFormatListText, mdiMap } from '@mdi/js'
import Icon from '@mdi/react'
import { lazy, Suspense } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { Link, Navigate, Outlet } from 'react-router'

const EmblemModal = lazy(() => import('./components/EmblemModal'))
const Maps = lazy(() => import('./components/Maps'))
const Search = lazy(() => import('./components/Search'))

import { hasMap } from './helpers/config'

import '@fontsource/hind'
import './App.css'

const App = ({ page }) => {
  return (
    <div className="app-container">
      {hasMap && (
        <div className="header-type-container">
          <Link
            className="header-type-button"
            role="button"
            tabIndex={0}
            to="/"
            aria-label="Page recherche"
          >
            <Icon
              className={`header-type-item${
                page === 'search' ? ' header-type-item--active' : ''
              }`}
              path={mdiFormatListText}
              size={0.75}
            />
          </Link>
          <Link
            className="header-type-button"
            role="button"
            tabIndex={0}
            to="/maps"
            aria-label="Page carte"
          >
            <Icon
              className={`header-type-item${
                page === 'maps' ? ' header-type-item--active' : ''
              }`}
              path={mdiMap}
              size={0.75}
            />
          </Link>
        </div>
      )}
      <Outlet />
      <HelmetProvider>
        <Suspense fallback={<div className="loading-placeholder">Chargement...</div>}>
          {page === 'search' && <Search />}
          {page === 'maps' && (hasMap ? <Maps /> : <Navigate to="/" replace />)}
          <EmblemModal />
        </Suspense>
      </HelmetProvider>
    </div>
  )
}

export default App
