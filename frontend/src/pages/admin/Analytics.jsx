import { useEffect, useState } from "react";
import BarChart from "../../components/charts/BarChart";
import DonutChart from "../../components/charts/DonutChart";
import { getAdminAnalytics } from "../../services/adminService";
import {
  getCategoryLabel,
  getPriorityLabel,
  getStatusLabel,
} from "../../utils/constants";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getAdminAnalytics();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load analytics.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading campus analytics...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Campus Complaint Analytics</h1>
          <p>
            Pure CSS/SVG visual breakdowns across status, category, priority,
            buildings, and departments.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="dashboard-two-col">
            <div className="card">
              <h2 className="card-title mb-16">Status Distribution</h2>
              <DonutChart
                data={data.by_status}
                labelFormatter={getStatusLabel}
              />
            </div>

            <div className="card">
              <h2 className="card-title mb-16">Priority Breakdown</h2>
              <DonutChart
                data={data.by_priority}
                labelFormatter={getPriorityLabel}
              />
            </div>
          </div>

          <div className="dashboard-two-col">
            <div className="card">
              <h2 className="card-title mb-16">Complaints by Category</h2>
              <BarChart
                data={data.by_category}
                labelFormatter={getCategoryLabel}
              />
            </div>

            <div className="card">
              <h2 className="card-title mb-16">Complaints by Building</h2>
              <BarChart data={data.by_building} />
            </div>
          </div>

          <div className="dashboard-two-col">
            <div className="card">
              <h2 className="card-title mb-16">Complaints by Department</h2>
              <BarChart data={data.by_department} />
            </div>

            <div className="card">
              <h2 className="card-title mb-16">Monthly Submissions</h2>
              <BarChart data={data.monthly_trend} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
