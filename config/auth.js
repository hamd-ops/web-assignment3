const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const session = require('express-session');
const MongoStore = require('connect-mongo');

function configureAuth(app) {
  const origin = new URL(process.env.APP_URL).origin;
  const useHttps = origin.startsWith('https://');

  if (useHttps) {
    app.set('trust proxy', 1);
  }

  app.use(session({
    name: 'tracker.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: useHttps,
      maxAge: 8 * 60 * 60 * 1000
    }
  }));

  // Keep only the driver's account ID and display name in the session.
  function onLogin(accessToken, refreshToken, profile, done) {
    done(null, {
      id: `${profile.provider}:${profile.id}`,
      name: profile.displayName || profile.username || profile.provider
    });
  }

  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: `${origin}/auth/google/callback`,
    state: true
  }, onLogin));

  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: `${origin}/auth/github/callback`,
    state: true
  }, onLogin));

  passport.serializeUser((user, done) => done(null, user));
  passport.deserializeUser((user, done) => done(null, user));

  app.use(passport.initialize());
  app.use(passport.session());

  app.use((req, res, next) => {
    res.locals.user = req.user || null;
    res.set('Cache-Control', 'private, no-store');

    if (req.method === 'POST' && req.get('Origin') !== origin) {
      return res.sendStatus(403);
    }
    next();
  });

  const afterLogin = {
    successRedirect: '/services',
    failureRedirect: '/services'
  };

  app.get('/auth/google', passport.authenticate('google', { scope: ['profile'] }));
  app.get('/auth/google/callback', passport.authenticate('google', afterLogin));

  app.get('/auth/github', passport.authenticate('github'));
  app.get('/auth/github/callback', passport.authenticate('github', afterLogin));

  app.post('/auth/logout', (req, res, next) => {
    req.logout(error => {
      if (error) return next(error);

      req.session.destroy(error => {
        if (error) return next(error);
        res.clearCookie('tracker.sid');
        res.redirect('/services');
      });
    });
  });
}

module.exports = configureAuth;