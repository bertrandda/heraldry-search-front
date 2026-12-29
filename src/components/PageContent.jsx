import { Pagination } from 'react-instantsearch'
import { Navigate, useLocation } from 'react-router'

import { getPageInfo } from '../helpers/page'

import CustomHit from './CustomHits'
import EmblemContent from './EmblemContent'

import '@fontsource/hind'
import './PageContent.css'

const PageContent = () => {
  const { pathname, state } = useLocation()
  const pageInfo = getPageInfo(pathname)

  if (pathname !== '/' && !pageInfo && !state?.emblem) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="search-panel">
      {pageInfo && (
        <div className="emblem-content">
          <EmblemContent emblemData={pageInfo} />
        </div>
      )}
      {!pageInfo && (
        <div className="search-panel__results">
          <CustomHit />
          <div className="pagination">
            <Pagination />
          </div>
        </div>
      )}
    </div>
  )
}

export default PageContent
