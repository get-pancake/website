import { acquisitionBankScript } from "@/lib/analytics/acquisition-bank.mjs";
import { tagManagerSourceJs } from "@/lib/analytics/google-tag-gateway.mjs";
import { TRACKER_GATE, gatedScriptLoader, trackerGateScript } from "@/lib/analytics/tracker-gate.mjs";
import {
  GOOGLE_TAG_MANAGER_ID,
  LEADJOURNEY_TRACKING_SCRIPT_URL,
  LINKEDIN_INSIGHT_PARTNER_ID,
  META_BROWSER_PIXEL_ID,
  PANCAKE_ANALYTICS_INGEST_ORIGIN,
} from "@/lib/analytics/vendor-config";
import { PRODUCTION_SITE_HOSTS } from "@/lib/site-config.mjs";

const googleTagManagerId = GOOGLE_TAG_MANAGER_ID;
// Each delayed tag inserts its script through the gate (lib/analytics/tracker-gate.mjs);
// without the gate (it is always rendered first) the tag would start at once, as before.
const trackerGate = `(window.${TRACKER_GATE}||function(run){run()})`;
const metaPixelId = META_BROWSER_PIXEL_ID;
// Vercel exposes VERCEL_ENV at build and runtime. Advertising and product
// analytics run only in production. GTM alone can be explicitly enabled on a
// preview for Tag Assistant; paid tags must still carry their production-host
// conditions inside the container.
export const productionVendorTrackingEnabled =
  process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production";
const tagManagerDebugEnabled =
  !productionVendorTrackingEnabled && process.env.PANCAKE_ANALYTICS_DEBUG === "1";
const tagManagerEnabled = productionVendorTrackingEnabled || tagManagerDebugEnabled;
// Both domains, apex and www (lib/site-config.mjs): the site answers on
// getpancake.ai and pancake.ai through the move, and tags run on either.
const productionHostnameGuard = `var h=window.location.hostname.toLowerCase();if(${JSON.stringify(PRODUCTION_SITE_HOSTS)}.indexOf(h)<0){return;}`;

// The document and the blog policy must use byte-identical scripts, in attribution order.
export const headScripts = [
  tagManagerEnabled && trackerGateScript(),
  productionVendorTrackingEnabled && gatedScriptLoader(LEADJOURNEY_TRACKING_SCRIPT_URL),
  productionVendorTrackingEnabled && acquisitionBankScript({
    hosts: PRODUCTION_SITE_HOSTS,
    endpoint: `${PANCAKE_ANALYTICS_INGEST_ORIGIN}/analytics/acquisition-touch`,
  }),
  tagManagerEnabled && `(function(){${tagManagerDebugEnabled ? "" : productionHostnameGuard}(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;${tagManagerSourceJs()}${trackerGate}(function(){f.parentNode.insertBefore(j,f);});
})(window,document,'script','dataLayer','${googleTagManagerId}');})();`,
  productionVendorTrackingEnabled && `(function(){${productionHostnameGuard}!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
${trackerGate}(function(){s.parentNode.insertBefore(t,s)})}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');})();`,
].filter((script): script is string => typeof script === "string");

export const linkedInScript = productionVendorTrackingEnabled ? `(function(){${productionHostnameGuard}window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push('${LINKEDIN_INSIGHT_PARTNER_ID}');(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";${trackerGate}(function(){s.parentNode.insertBefore(b,s);});})(window.lintrk);})();` : null;
