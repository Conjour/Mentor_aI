import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  // Generate username from email if not exists
  const email = claims["email"];
  const userId = claims["sub"];
  const existingUser = await storage.getUser(userId);
  
  let username: string | undefined;
  if (!existingUser?.username) {
    // Extract base username from email (part before @) and sanitize
    let baseUsername = email ? email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : '';
    
    // If sanitization resulted in empty string, use fallback based on user ID
    if (!baseUsername) {
      baseUsername = `user_${userId.slice(0, 8)}`;
    }
    
    // Check if username is already taken, if so append random number
    let candidate = baseUsername;
    let attempts = 0;
    while (attempts < 10) {
      const userWithUsername = await storage.getUserByUsername(candidate);
      if (!userWithUsername) {
        username = candidate;
        break;
      }
      candidate = `${baseUsername}${Math.floor(Math.random() * 10000)}`;
      attempts++;
    }
    
    // Guaranteed fallback: if all attempts failed, use user ID portion as unique identifier
    if (!username) {
      username = `user_${userId.replace(/-/g, '').slice(0, 12)}`;
    }
  }
  
  await storage.upsertUser({
    id: userId,
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    username: username || existingUser?.username,
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  const registeredStrategies = new Set<string>();

  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify,
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  // Provider-specific OAuth routes - all redirect to unified Replit Auth
  // which shows a provider selection screen
  app.get("/api/auth/google", (req, res, next) => {
    console.log("[OAuth] Google OAuth initiated, hostname:", req.hostname);
    ensureStrategy(req.hostname);
    console.log("[OAuth] Strategy ensured, starting authentication");
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/auth/github", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/auth/apple", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/auth/x", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    console.log("[OAuth] Callback received, hostname:", req.hostname);
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, async (err: any, user: any) => {
      console.log("[OAuth] Passport authentication completed, err:", err, "user exists:", !!user);
      if (err || !user) {
        console.error("OAuth callback error:", err);
        return res.redirect("/login?error=oauth_failed");
      }

      try {
        // Get the user ID from the claims
        const claims = user.claims;
        const userId = claims?.sub;
        console.log("[OAuth] User claims:", claims ? "present" : "missing", "userId:", userId);
        
        if (!userId) {
          console.error("No user ID in OAuth claims");
          return res.redirect("/login?error=no_user_id");
        }

        // Set the userId cookie so the frontend can authenticate
        res.cookie('userId', userId, { 
          httpOnly: true, 
          secure: true,
          sameSite: 'none',
          maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });
        console.log("[OAuth] Set userId cookie:", userId);

        // Log the user in with Passport
        req.logIn(user, (loginErr) => {
          if (loginErr) {
            console.error("Passport login error:", loginErr);
            return res.redirect("/login?error=login_failed");
          }
          
          console.log("[OAuth] Passport login successful, redirecting to /");
          // Successfully authenticated - redirect to dashboard
          res.redirect("/");
        });
      } catch (error) {
        console.error("OAuth callback processing error:", error);
        res.redirect("/login?error=processing_failed");
      }
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
