import PropTypes from 'prop-types'
import { useHits, useInstantSearch } from 'react-instantsearch'

import EmblemItem, { SkeletonItem } from './EmblemItem'

const HITS_PER_PAGE = 18

const Hits = ({ hits = [], results }) => {
  const { status } = useInstantSearch({ catchError: true })

  if (status === 'error') {
    return (
      <p className="search-message" role="alert">
        La recherche est momentanément indisponible. Réessayez dans quelques instants.
      </p>
    )
  }

  const showSkeleton = !results || results.__isArtificial

  if (!showSkeleton && hits.length === 0) {
    return (
      <p className="search-message" role="status">
        {results.query
          ? `Aucun blason ne correspond à « ${results.query} ».`
          : 'Aucun blason trouvé.'}
      </p>
    )
  }

  const items = showSkeleton
    ? Array.from({ length: HITS_PER_PAGE }, (_, i) => (
        <div key={`skeleton-${i}`} className="ais-Hits-item">
          <SkeletonItem />
        </div>
      ))
    : hits.map(hit => (
        <div
          key={`${hit.objectID || hit.emblemId}-${hit.name}-item`}
          className="ais-Hits-item"
        >
          <EmblemItem hit={hit} />
        </div>
      ))

  return (
    <div className="ais-Hits">
      <div className="ais-Hits-list">
        {items}
      </div>
    </div>
  )
}

const CustomHits = connectHits(Hits)

Hits.propTypes = {
  hits: PropTypes.array,
}

export default CustomHits

function connectHits(Component) {
  return function (props) {
    const data = useHits(props)

    return <Component {...props} {...data} />
  }
}
