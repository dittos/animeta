import express from 'express';
import { ApiError, MigratedSession } from './backend';

const SESSION_COOKIE_NAME = 'sessionid';

// Keep this format check in sync with backend-ts/src/auth/session.ts so that
// frontend-server can decide whether a cookie needs migration without the signing secret.
export function isPlausibleLegacySessionKey(key: unknown): key is string {
  if (typeof key !== 'string' || key.length === 0) return false;
  if (key.startsWith('v2.')) return false;
  if (!/^[A-Za-z0-9._-]+:[0-9A-Za-z]{1,7}:[A-Za-z0-9_-]+$/.test(key)) return false;
  const parts = key.split(':');
  if (parts.length !== 3) return false;
  const [value] = parts;
  if (value.startsWith('.')) {
    return /^\.[A-Za-z0-9_-]+$/.test(value);
  }
  return /^[A-Za-z0-9_-]+$/.test(value);
}

export function createSessionMigrationMiddleware(options: {
  migrateSession(sessionKey: string): Promise<MigratedSession>;
  sessionCookieDomain?: string;
}) {
  function baseCookieOptions(): express.CookieOptions {
    const cookieOptions: express.CookieOptions = {
      path: '/',
      httpOnly: true,
    };
    if (options.sessionCookieDomain) {
      cookieOptions.domain = options.sessionCookieDomain;
    }
    return cookieOptions;
  }

  async function migrateRequest(req: express.Request, res: express.Response) {
    if (req.path === '/api/fe/sessions') {
      return;
    }
    const current = req.cookies?.[SESSION_COOKIE_NAME];
    if (!isPlausibleLegacySessionKey(current)) {
      return;
    }

    let migrated: MigratedSession;
    try {
      migrated = await options.migrateSession(current);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 410)) {
        res.clearCookie(SESSION_COOKIE_NAME, baseCookieOptions());
        if (req.cookies) {
          delete req.cookies[SESSION_COOKIE_NAME];
        }
      } else {
        console.error('session migration failed', err instanceof ApiError ? `status=${err.status}` : err);
      }
      return;
    }

    if (!migrated || typeof migrated.sessionKey !== 'string' || !migrated.sessionKey.startsWith('v2.')) {
      return;
    }

    if (req.cookies) {
      req.cookies[SESSION_COOKIE_NAME] = migrated.sessionKey;
    }
    const cookieOptions = baseCookieOptions();
    if (typeof migrated.expiryMs === 'number' && migrated.expiryMs > 0) {
      cookieOptions.maxAge = migrated.expiryMs;
    }
    res.cookie(SESSION_COOKIE_NAME, migrated.sessionKey, cookieOptions);
  }

  return function sessionMigrationMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
    void migrateRequest(req, res).then(() => next(), err => {
      console.error('session migration middleware failed', err);
      next();
    });
  };
}
