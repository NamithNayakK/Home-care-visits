const { useEffect, useState } = React;

function ProblemVisitsApp() {
  const [visits, setVisits] = useState([]);
  const [reasons, setReasons] = useState([]);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = reason ? `?reason=${encodeURIComponent(reason)}` : "";

    setLoading(true);
    setError("");

    Promise.all([
      fetch(`/problem-visits${query}`, { signal: controller.signal }),
      fetch("/problem-visits/reasons", { signal: controller.signal }),
    ])
      .then(async ([visitsResponse, reasonsResponse]) => {
        if (!visitsResponse.ok || !reasonsResponse.ok) {
          throw new Error("Could not load problem visits.");
        }

        return Promise.all([visitsResponse.json(), reasonsResponse.json()]);
      })
      .then(([visitData, reasonData]) => {
        setVisits(visitData);
        setReasons(reasonData);
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Could not load problem visits.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reason]);

  return (
    <section>
      <h1>Problem visits</h1>
      <p className="description">
        Visits with a status other than Completed. The status is shown as the
        reason.
      </p>

      <div className="filters">
        <label htmlFor="reason-filter">Filter by reason</label>
        <select
          id="reason-filter"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        >
          <option value="">All reasons</option>
          {reasons.map((visitReason) => (
            <option key={visitReason} value={visitReason}>
              {visitReason}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="message error" role="alert">
          {error}
        </p>
      ) : loading ? (
        <p className="message" role="status">
          Loading visits…
        </p>
      ) : visits.length === 0 ? (
        <p className="message">No problem visits found for this reason.</p>
      ) : (
        <>
          <p aria-live="polite">
            {visits.length} {visits.length === 1 ? "visit" : "visits"}
          </p>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th scope="col">Visit</th>
                  <th scope="col">Client</th>
                  <th scope="col">Service</th>
                  <th scope="col">Start</th>
                  <th scope="col">End</th>
                  <th scope="col">Reason</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((visit) => (
                  <tr key={visit.visit_id}>
                    <td>{visit.visit_id}</td>
                    <td>{visit.client}</td>
                    <td>{visit.service}</td>
                    <td>{visit.start}</td>
                    <td>{visit.end}</td>
                    <td>{visit.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<ProblemVisitsApp />);