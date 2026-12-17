import { motion } from 'framer-motion';
import { fadeUp } from '../utils/motion';

const row = 'flex items-center gap-4 p-4 sm:flex-col sm:gap-0 sm:p-0';

/**
 * Contact info card — icon, label and a value that can be a link.
 */
export default function ContactCard({ icon: Icon, label, value, href }) {
  const content = (
    <>
      <div className="flex h-12 w-12 shrink-0 items-center sm:mb-4 sm:h-14 sm:w-14 justify-center rounded-full
                      bg-maroon/10 text-maroon dark:bg-gold/10 dark:text-gold text-xl sm:text-2xl transition-colors duration-300
                      group-hover:bg-maroon group-hover:text-gold-light dark:group-hover:bg-maroon dark:group-hover:text-gold-light">
        <Icon />
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-semibold text-dark dark:text-cream">{label}</h3>
        <p className="mt-0.5 text-sm text-dark/75 dark:text-cream/75 break-words sm:mt-1">{value}</p>
      </div>
    </>
  );

  return (
    <motion.div variants={fadeUp} whileHover={{ y: -6 }}
      className="group sm:rounded-2xl sm:bg-white sm:dark:bg-dark-soft sm:p-7 sm:text-center sm:shadow-soft
                 sm:border sm:border-gold/25 sm:hover:border-gold transition-all">
      {href ? (
        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
           className={row}>
          {content}
        </a>
      ) : (
        <div className={row}>{content}</div>
      )}
    </motion.div>
  );
}
