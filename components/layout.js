import styles from './Layout.module.css';
import { Analytics } from "@vercel/analytics/next"

export default function Layout({ children }) {
    return <div className={styles.container}>{children}</div>;
}  