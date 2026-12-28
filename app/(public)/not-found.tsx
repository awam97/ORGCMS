const STYLES = `
body { height: 100%; background: #fafafa; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #777; font-weight: 300; }
h1 { font-weight: lighter; letter-spacing: normal; font-size: 3rem; margin-top: 0; margin-bottom: 0; color: #222; }
.wrap { max-width: 1024px; margin: 5rem auto; padding: 2rem; background: #fff; text-align: center; border: 1px solid #efefef; border-radius: 0.5rem; position: relative; }
p { margin-top: 1.5rem; }
`;

/** The original site's plain 404 page. */
export default function NotFound() {
  return (
    <>
      <head>
        <title>404 - Page Not Found</title>
        <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      </head>
      <body dir="ltr">
        <div className="wrap">
          <h1>404</h1>
          <p>Sorry! Cannot seem to find the page you were looking for.</p>
        </div>
      </body>
    </>
  );
}
