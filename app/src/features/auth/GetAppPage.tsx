import { Link } from 'react-router-dom';
import styles from './RegisterPage.module.css';
import login from './LoginPage.module.css';
import { AppFooter } from '../../components/AppFooter';

// Accounts are only made in the apps: they ask for the date of birth (13+, Hangouts 18+).
// specs/product-framework.md §4 · replaces the old web sign-up form.
export function GetAppPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>Infotograf</div>
        <p className={styles.subtitle}>New accounts are made in the app. Download it to sign up.</p>
        <div className={login.appLinks}>
          <a href="https://apps.apple.com/app/id6761331537" target="_blank" rel="noopener noreferrer" className={login.storeBtn}>
            App Store
          </a>
          <a href="https://play.google.com/apps/testing/com.infotograf.android" target="_blank" rel="noopener noreferrer" className={login.storeBtn}>
            Google Play (Beta)
          </a>
        </div>
        <p className={styles.subtitle}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
      <AppFooter />
    </div>
  );
}
