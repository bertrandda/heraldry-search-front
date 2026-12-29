import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import ReactModal from 'react-modal'
import { useLocation, useNavigate } from 'react-router'

import { getPageInfo } from '../helpers/page'

import './EmblemModal.css'
import EmblemContent from './EmblemContent'

ReactModal.setAppElement('#root')

const EmblemModal = () => {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()

  const emblemData = getPageInfo(pathname) ? undefined : state?.emblem

  const closeModal = () => navigate(-1)

  return (
    <ReactModal
      className="emblem-modal-window"
      overlayClassName="emblem-modal"
      isOpen={Boolean(emblemData?.path)}
      contentLabel="emblem-modal"
      onRequestClose={closeModal}
    >
      <Icon
        className="close-modal"
        path={mdiClose}
        size={1}
        color="rgb(58, 69, 112)"
        onClick={closeModal}
      />
      <EmblemContent emblemData={emblemData} />
    </ReactModal>
  )
}

export default EmblemModal
