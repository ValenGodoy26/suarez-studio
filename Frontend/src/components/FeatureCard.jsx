import { motion } from "framer-motion";

export default function FeatureCard({
  icon: Icon,
  chip,
  title,
  text,
  footerLabel,
  footerValue,
  className = "",
  delay = 0,
}) {
  return (
    <motion.article
      className={`premium-card ${className}`.trim()}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay }}
    >
      <div className="premium-card-glow" aria-hidden="true" />
      <div className="premium-card-noise" aria-hidden="true" />
      <span
        className="premium-card-corner premium-card-corner-left"
        aria-hidden="true"
      />
      <span
        className="premium-card-corner premium-card-corner-right"
        aria-hidden="true"
      />

      <div className="premium-card-top">
        {chip ? <span className="premium-chip">{chip}</span> : <span />}
        {Icon ? (
          <div className="premium-icon">
            <Icon size={22} />
          </div>
        ) : null}
      </div>

      <div className="premium-content">
        <h3>{title}</h3>
        <div className="premium-line" aria-hidden="true" />
        <p>{text}</p>
      </div>

      {(footerLabel || footerValue) && (
        <div className="premium-footer">
          {footerLabel ? (
            <span className="premium-footer-label">{footerLabel}</span>
          ) : null}
          {footerValue ? (
            <span className="premium-footer-value">{footerValue}</span>
          ) : null}
        </div>
      )}
    </motion.article>
  );
}