import traceVaultLogo from '../assets/icon_tracevault.png'
import { Link } from 'react-router-dom'
import './SiteChrome.css'

function Brand({ footer = false, to = '/', className = '', ariaLabel = 'TraceVault home' }) {
  return (
    <Link className={`brand${footer ? ' brand-footer' : ''}${className ? ` ${className}` : ''}`} to={to} aria-label={ariaLabel}>
      <span className="brand-mark" aria-hidden="true">
        <img src={traceVaultLogo} alt="" />
      </span>
      <span className="brand-name">TraceVault</span>
    </Link>
  )
}

export default Brand
