// Counts the visit in the control panel's visit report. The page came from a cache, so the server did not see it.
navigator.sendBeacon('/api/visit', window.location.pathname);
