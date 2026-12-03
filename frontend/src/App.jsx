import { useState } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  Upload,
  Database,
  BrainCircuit,
  FileBarChart,
  Settings,
  Search,
  Bell,
  TrendingUp,
  ShoppingCart,
  IndianRupee,
  Activity,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

import "./App.css";

const COLORS = ["#6366f1", "#06b6d4", "#a78bfa", "#22c55e"];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [selectedFile, setSelectedFile] = useState(null);
  const [datasetProfile, setDatasetProfile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [cleaningResult, setCleaningResult] = useState(null);
  const [cleaningLoading, setCleaningLoading] = useState(false);

  const [analyticsData, setAnalyticsData] = useState(null);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const [predictionData, setPredictionData] = useState(null);
  const [insightsData, setInsightsData] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [predictionLoading, setPredictionLoading] = useState(false);

  // Upload and profile dataset
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Please select a CSV or Excel file.");
      return;
    }

    setLoading(true);
    setUploadError("");
    setDatasetProfile(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/data/profile",
        formData
      );

      setDatasetProfile(response.data.data);
    } catch (error) {
      setUploadError(
        error.response?.data?.detail ||
        "Unable to analyze the dataset."
      );
    } finally {
      setLoading(false);
    }
  };

  // Clean dataset
  const handleClean = async () => {
    if (!selectedFile) {
      setUploadError("Please upload a dataset first.");
      return;
    }

    setCleaningLoading(true);
    setCleaningResult(null);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/data/clean",
        formData
      );

      setCleaningResult(response.data);
    } catch (error) {
      setUploadError(
        error.response?.data?.detail ||
        "Unable to clean the dataset."
      );
    } finally {
      setCleaningLoading(false);
    }
  };

  // Analyze business data
  const handleAnalytics = async (isReport = false) => {
    if (!selectedFile) {
      setUploadError("Please upload a dataset first.");
      return;
    }

    if (isReport) {
      setReportGenerated(false);
    }

    setAnalyticsLoading(true);
    setAnalyticsData(null);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/data/analytics",
        formData
      );

      setAnalyticsData(response.data);

      if (isReport) {
        setReportGenerated(true);
      }
    } catch (error) {
      if (isReport) {
        setReportGenerated(false);
      }

      setUploadError(
        error.response?.data?.detail ||
        "Unable to analyze business data."
      );
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Generate sales predictions
  const handlePrediction = async () => {
    if (!selectedFile) {
      setUploadError("Please upload a dataset first.");
      return;
    }

    setPredictionLoading(true);
    setPredictionData(null);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/data/predict-sales",
        formData
      );

      setPredictionData(response.data);
    } catch (error) {
      setUploadError(
        error.response?.data?.detail ||
        "Unable to predict sales."
      );
    } finally {
      setPredictionLoading(false);
    }
  };

  // Generate AI business insights
  const handleGenerateInsights = async () => {
    if (!selectedFile) {
      setUploadError("Please upload a dataset first.");
      return;
    }

    setInsightsLoading(true);
    setInsightsData(null);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/data/insights",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setInsightsData(response.data);
    } catch (error) {
      setUploadError(
        error.response?.data?.detail ||
        "Unable to generate AI insights."
      );
    } finally {
      setInsightsLoading(false);
    }
  };

  // Download sales forecast
  const handleExportForecast = () => {
    if (!predictionData || !predictionData.predictions?.length) {
      return;
    }

    const csvHeader = "Day,Predicted Sales (INR)";

    const csvRows = predictionData.predictions.map((item) =>
      `${item.day},${item.predicted_sales}`
    );

    const csvContent = [csvHeader, ...csvRows].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.href = url;
    link.download = "nexora_sales_forecast.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Convert API product data into chart data
  const productData = analyticsData?.sales_by_product
    ? Object.entries(analyticsData.sales_by_product).map(
        ([name, value]) => ({
          name,
          value: Number(value),
        })
      )
    : [];

  // Convert API regional data into chart data
  const regionData = analyticsData?.sales_by_region
    ? Object.entries(analyticsData.sales_by_region).map(
        ([region, sales]) => ({
          region,
          sales: Number(sales),
        })
      )
    : [];

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Upload Dataset", icon: Upload },
    { name: "Data Explorer", icon: Database },
    { name: "AI Predictions", icon: BrainCircuit },
    { name: "AI Business Insights", icon: Sparkles },
    { name: "Reports", icon: FileBarChart },
  ];

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h2>Nexora AI</h2>
            <span>BUSINESS INTELLIGENCE</span>
          </div>
        </div>

        <p className="menu-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setReportGenerated(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <button
            className="nav-item"
            onClick={() => {
              setActivePage("Settings");
              setReportGenerated(false);
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">N</div>

            <div>
              <strong>Nexora User</strong>
              <span>Administrator</span>
            </div>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP BAR */}
        <header className="topbar">

          <div>
            <h1>{activePage}</h1>
            <p>Welcome to your intelligent business workspace.</p>
          </div>

          <div className="topbar-actions">

            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search analytics..." />
            </div>

            <button className="icon-button">
              <Bell size={20} />
            </button>

            <div className="top-avatar">N</div>

          </div>
        </header>

        {/* UPLOAD DATASET PAGE */}
        {activePage === "Upload Dataset" ? (

          <div className="placeholder-page">

            <Upload size={40} />

            <h2>Upload Your Dataset</h2>

            <p>
              Select a CSV or Excel file to analyze with Nexora AI.
            </p>

            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(event) => {
                setSelectedFile(event.target.files[0] || null);
                setUploadError("");
                setDatasetProfile(null);
                setCleaningResult(null);
                setAnalyticsData(null);
                setReportGenerated(false);
              }}
            />

            {selectedFile && (
              <p>Selected: {selectedFile.name}</p>
            )}

            <button
              onClick={handleUpload}
              disabled={loading || !selectedFile}
            >
              {loading ? "Analyzing..." : "Upload and Analyze"}
            </button>

            <button
              onClick={handleClean}
              disabled={cleaningLoading || !selectedFile}
            >
              {cleaningLoading ? "Cleaning..." : "Clean Dataset"}
            </button>

            <button
              onClick={handleAnalytics}
              disabled={analyticsLoading || !selectedFile}
            >
              {analyticsLoading
                ? "Analyzing..."
                : "Analyze Business Data"}
            </button>

            {uploadError && (
              <p style={{ color: "#f87171" }}>
                {uploadError}
              </p>
            )}

            {/* BUSINESS ANALYTICS RESULTS */}
            {analyticsData && (
              <div className="cleaning-results">

                <h3>Business Analytics Results</h3>

                <p>
                  Total Sales: ₹
                  {Number(analyticsData.total_sales).toLocaleString("en-IN")}
                </p>

                <p>
                  Average Sales: ₹
                  {Number(analyticsData.average_sales).toLocaleString(
                    "en-IN",
                    { maximumFractionDigits: 2 }
                  )}
                </p>

                <p>
                  Total Rows: {analyticsData.total_rows}
                </p>

                <p>
                  Total Columns: {analyticsData.total_columns}
                </p>

                <h3>Sales by Product</h3>

                {Object.entries(
                  analyticsData.sales_by_product || {}
                ).map(([product, sales]) => (
                  <p key={product}>
                    {product}: ₹
                    {Number(sales).toLocaleString("en-IN")}
                  </p>
                ))}

                <h3>Sales by Region</h3>

                {Object.entries(
                  analyticsData.sales_by_region || {}
                ).map(([region, sales]) => (
                  <p key={region}>
                    {region}: ₹
                    {Number(sales).toLocaleString("en-IN")}
                  </p>
                ))}

              </div>
            )}

            {/* DATA CLEANING RESULTS */}
            {cleaningResult && (
              <div className="cleaning-results">

                <h3>Data Cleaning Results</h3>

                <p>
                  Original Rows:{" "}
                  {cleaningResult.cleaning_summary.original_rows}
                </p>

                <p>
                  Remaining Rows:{" "}
                  {cleaningResult.cleaning_summary.remaining_rows}
                </p>

                <p>
                  Duplicates Removed:{" "}
                  {cleaningResult.cleaning_summary.duplicates_removed}
                </p>

                <p>
                  Missing Values Before:{" "}
                  {cleaningResult.cleaning_summary.missing_values_before}
                </p>

                <p>
                  Missing Values After:{" "}
                  {cleaningResult.cleaning_summary.missing_values_after}
                </p>

                <h3>Cleaned Dataset Preview</h3>

                {cleaningResult.cleaned_data.length > 0 && (
                  <>

                    <button
                      onClick={() => {
                        const headers = Object.keys(
                          cleaningResult.cleaned_data[0]
                        );

                        const csvRows = [
                          headers.join(","),

                          ...cleaningResult.cleaned_data.map((row) =>
                            headers.map((header) =>
                              JSON.stringify(row[header] ?? "")
                            ).join(",")
                          ),
                        ];

                        const csvContent = csvRows.join("\n");

                        const blob = new Blob(
                          [csvContent],
                          { type: "text/csv;charset=utf-8;" }
                        );

                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");

                        link.href = url;
                        link.download = "nexora_cleaned_dataset.csv";
                        link.click();

                        URL.revokeObjectURL(url);
                      }}
                    >
                      Download Cleaned CSV
                    </button>

                    <div style={{ overflowX: "auto", marginTop: "20px" }}>

                      <p>
                        Successfully cleaned{" "}
                        {cleaningResult.cleaned_data.length} records.
                      </p>

                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          color: "white",
                        }}
                      >

                        <thead>
                          <tr>
                            {Object.keys(
                              cleaningResult.cleaned_data[0]
                            ).map((column) => (
                              <th
                                key={column}
                                style={{
                                  padding: "12px",
                                  borderBottom: "1px solid #555",
                                }}
                              >
                                {column}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>
                          {cleaningResult.cleaned_data.map(
                            (row, index) => (
                              <tr key={index}>
                                {Object.keys(
                                  cleaningResult.cleaned_data[0]
                                ).map((column) => (
                                  <td
                                    key={column}
                                    style={{
                                      padding: "12px",
                                      borderBottom: "1px solid #333",
                                    }}
                                  >
                                    {String(row[column] ?? "")}
                                  </td>
                                ))}
                              </tr>
                            )
                          )}
                        </tbody>

                      </table>
                    </div>

                  </>
                )}

              </div>
            )}

            {/* DATASET PROFILE RESULTS */}
            {datasetProfile && (
              <div className="cleaning-results">

                <h3>Analysis Results</h3>

                <p>
                  Rows: {datasetProfile.total_rows}
                </p>

                <p>
                  Columns: {datasetProfile.total_columns}
                </p>

                <p>
                  Duplicate Rows: {datasetProfile.duplicate_rows}
                </p>

                <p>
                  Missing Values: {datasetProfile.total_missing_values}
                </p>

                {datasetProfile.preview &&
                  datasetProfile.preview.length > 0 && (

                    <div style={{ overflowX: "auto", marginTop: "25px" }}>

                      <h3>Dataset Preview</h3>

                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          color: "white",
                        }}
                      >

                        <thead>
                          <tr>
                            {Object.keys(
                              datasetProfile.preview[0]
                            ).map((column) => (
                              <th
                                key={column}
                                style={{
                                  padding: "12px",
                                  borderBottom: "1px solid #555",
                                }}
                              >
                                {column}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>
                          {datasetProfile.preview.map((row, index) => (
                            <tr key={index}>
                              {Object.keys(
                                datasetProfile.preview[0]
                              ).map((column) => (
                                <td
                                  key={column}
                                  style={{
                                    padding: "12px",
                                    borderBottom: "1px solid #333",
                                  }}
                                >
                                  {String(row[column] ?? "")}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>

                      </table>
                    </div>
                  )}

              </div>
            )}

          </div>

        ) : activePage === "Data Explorer" ? (

          /* DATA EXPLORER PAGE */
          <div className="placeholder-page">

            <Database size={40} />

            <h2>Data Explorer</h2>

            <p>
              Explore the structure and quality of your uploaded dataset.
            </p>

            {!datasetProfile ? (

              <p>Please upload a dataset first.</p>

            ) : (

              <>

                <div className="stats-grid">

                  <div className="stat-card">
                    <h3>Total Rows</h3>
                    <h2>{datasetProfile.total_rows}</h2>
                  </div>

                  <div className="stat-card">
                    <h3>Total Columns</h3>
                    <h2>{datasetProfile.total_columns}</h2>
                  </div>

                  <div className="stat-card">
                    <h3>Missing Values</h3>
                    <h2>{datasetProfile.total_missing_values}</h2>
                  </div>

                  <div className="stat-card">
                    <h3>Duplicate Rows</h3>
                    <h2>{datasetProfile.duplicate_rows}</h2>
                  </div>

                </div>

                <div className="quality-card">

                  <h3>Data Quality Score</h3>

                  <h2>
                    {Math.max(
                      0,
                      100 -
                        (
                          (
                            datasetProfile.total_missing_values +
                            datasetProfile.duplicate_rows
                          ) /
                          Math.max(datasetProfile.total_rows, 1)
                        ) *
                        100
                    ).toFixed(1)}%
                  </h2>

                  <p>
                    Based on missing values and duplicate rows
                  </p>

                </div>

                <h3>Column Information</h3>

                <div style={{ overflowX: "auto" }}>

                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      color: "white",
                    }}
                  >

                    <thead>
                      <tr>
                        <th>Column Name</th>
                        <th>Data Type</th>
                        <th>Missing Values</th>
                        <th>Unique Values</th>
                      </tr>
                    </thead>

                    <tbody>
                      {datasetProfile.columns.map((column, index) => (
                        <tr key={index}>
                          <td>{column.column}</td>
                          <td>{column.data_type}</td>
                          <td>{column.missing_values}</td>
                          <td>{column.unique_values}</td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>

              </>
            )}

          </div>

        ) : activePage === "Dashboard" ? (

          /* DASHBOARD PAGE */
          <div className="dashboard-content">

            <section className="welcome-banner">

              <div>

                <span className="banner-label">
                  <Sparkles size={15} />
                  AI POWERED ANALYTICS
                </span>

                <h2>
                  Turn your business data into decisions.
                </h2>

                <p>
                  Monitor performance, discover insights and predict
                  what comes next with Nexora AI.
                </p>

              </div>

              <div className="banner-decoration">
                <BrainCircuit size={100} />
              </div>

            </section>

            {/* KPI CARDS */}
            <section className="stats-grid">

              <div className="stat-card">

                <div className="stat-top">
                  <span>Total Sales</span>

                  <div className="stat-icon purple">
                    <IndianRupee size={21} />
                  </div>
                </div>

                <h2>
                  {analyticsData
                    ? `₹${Number(
                        analyticsData.total_sales
                      ).toLocaleString("en-IN")}`
                    : "₹0"}
                </h2>

                <p>
                  <TrendingUp size={15} />
                  {analyticsData
                    ? "Actual dataset total"
                    : "Upload a dataset to begin"}
                </p>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Total Records</span>

                  <div className="stat-icon blue">
                    <ShoppingCart size={21} />
                  </div>
                </div>

                <h2>
                  {analyticsData?.total_rows ?? 0}
                </h2>

                <p>
                  <Activity size={15} />
                  Records analyzed
                </p>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Products</span>

                  <div className="stat-icon green">
                    <Database size={21} />
                  </div>
                </div>

                <h2>
                  {productData.length}
                </h2>

                <p>Unique products detected</p>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Average Sales</span>

                  <div className="stat-icon orange">
                    <TrendingUp size={21} />
                  </div>
                </div>

                <h2>
                  {analyticsData
                    ? `₹${Number(
                        analyticsData.average_sales
                      ).toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}`
                    : "₹0"}
                </h2>

                <p>Average per record</p>

              </div>

            </section>

            {/* CHARTS */}
            {analyticsData ? (

              <section className="charts-grid">

                {/* REGIONAL SALES CHART */}
                <div className="chart-card sales-chart">

                  <div className="chart-heading">

                    <div>
                      <h3>Sales by Region</h3>
                      <p>Actual regional sales performance</p>
                    </div>

                    <ArrowUpRight size={20} />

                  </div>

                  <ResponsiveContainer width="100%" height={280}>

                    <BarChart data={regionData}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#252b3b"
                      />

                      <XAxis
                        dataKey="region"
                        stroke="#9299aa"
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        stroke="#9299aa"
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        formatter={(value) =>
                          `₹${Number(value).toLocaleString("en-IN")}`
                        }
                        contentStyle={{
                          background: "#171d2b",
                          border: "1px solid #30394c",
                          borderRadius: "10px",
                          color: "#fff",
                        }}
                      />

                      <Bar
                        dataKey="sales"
                        fill="#818cf8"
                        radius={[6, 6, 0, 0]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

                {/* PRODUCT PERFORMANCE CHART */}
                <div className="chart-card product-chart">

                  <div className="chart-heading">

                    <div>
                      <h3>Product Performance</h3>
                      <p>Actual sales by product</p>
                    </div>

                  </div>

                  <ResponsiveContainer width="100%" height={220}>

                    <PieChart>

                      <Pie
                        data={productData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={5}
                      >

                        {productData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}

                      </Pie>

                      <Tooltip
                        formatter={(value) =>
                          `₹${Number(value).toLocaleString("en-IN")}`
                        }
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  <div className="legend">

                    {productData.map((product, index) => (

                      <div key={product.name}>

                        <span
                          className="legend-dot"
                          style={{
                            background: COLORS[index % COLORS.length],
                          }}
                        />

                        {product.name}

                      </div>

                    ))}

                  </div>

                </div>

              </section>

            ) : (

              <div className="chart-card" style={{ padding: "35px" }}>

                <Database size={35} />

                <h3>No Analytics Data Available</h3>

                <p>
                  Upload your CSV or Excel dataset and click
                  Analyze Business Data to view your live dashboard.
                </p>

                <button
                  onClick={() => setActivePage("Upload Dataset")}
                >
                  Upload Dataset <ArrowUpRight size={17} />
                </button>

              </div>

            )}

            {/* BOTTOM SECTION */}
            <section className="bottom-grid">

              <div className="chart-card">

                <div className="chart-heading">

                  <div>
                    <h3>Dataset Summary</h3>
                    <p>Overview of your uploaded data</p>
                  </div>

                </div>

                <p>
                  Total Records: {analyticsData?.total_rows ?? 0}
                </p>

                <p>
                  Total Columns: {analyticsData?.total_columns ?? 0}
                </p>

                <p>
                  Products Detected: {productData.length}
                </p>

                <p>
                  Regions Detected: {regionData.length}
                </p>

              </div>

              <div className="ai-card">

                <div className="ai-card-icon">
                  <Sparkles size={24} />
                </div>

                <h3>Meet your AI Business Assistant</h3>

                <p>
                  Ask questions about your business data and
                  discover meaningful insights.
                </p>

                <button
                  onClick={() => setActivePage("AI Predictions")}
                >
                  Explore AI Features
                  <ArrowUpRight size={17} />
                </button>

              </div>

            </section>

          </div>

        ) : activePage === "AI Predictions" ? (

          <div className="placeholder-page">
            <Sparkles size={40} />

            <h2>AI Sales Predictions</h2>

            <p>Forecast your future sales using Machine Learning.</p>

            <button
              className="primary-btn"
              onClick={handlePrediction}
              disabled={predictionLoading || !selectedFile}
            >
              {predictionLoading
                ? "Generating Predictions..."
                : "Generate Sales Forecast"}
            </button>

            {predictionData && (
              <div
                className="forecast-results"
                style={{
                  width: "100%",
                  maxWidth: "1000px",
                  alignSelf: "stretch",
                  boxSizing: "border-box"
                }}
              >

                <h3>7-Day Sales Forecast</h3>

                <p>Model: {predictionData.model}</p>

                <p>
                  Historical Records: {predictionData.historical_records}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: "16px",
                    width: "100%",
                    marginTop: "25px",
                    marginBottom: "25px"
                  }}
                >

                  <div style={{ background: "#1e293b", padding: "20px", borderRadius: "12px" }}>
                    <p style={{ color: "#94a3b8" }}>Highest Predicted Sales</p>
                    <h2 style={{ color: "#38bdf8" }}>
                      ₹{Math.max(...predictionData.predictions.map(item => item.predicted_sales)).toLocaleString("en-IN")}
                    </h2>
                  </div>

                  <div style={{ background: "#1e293b", padding: "20px", borderRadius: "12px" }}>
                    <p style={{ color: "#94a3b8" }}>Average Predicted Sales</p>
                    <h2 style={{ color: "#a78bfa" }}>
                      ₹{(
                        predictionData.predictions.reduce(
                          (sum, item) => sum + item.predicted_sales, 0
                        ) / predictionData.predictions.length
                      ).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                    </h2>
                  </div>

                  <div style={{ background: "#1e293b", padding: "20px", borderRadius: "12px" }}>
                    <p style={{ color: "#94a3b8" }}>Forecast Days</p>
                    <h2 style={{ color: "#22c55e" }}>
                      {predictionData.predictions.length}
                    </h2>
                  </div>

                </div>

                <div style={{ width: "100%", height: 450, marginTop: 30 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={predictionData.predictions}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                      <XAxis dataKey="day" stroke="#94a3b8" />

                      <YAxis
                        stroke="#94a3b8"
                        tickFormatter={(value) => `₹${value / 1000}k`}
                      />

                      <Tooltip
                        formatter={(value) => [
                          `₹${Number(value).toLocaleString("en-IN")}`,
                          "Predicted Sales"
                        ]}
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          border: "1px solid #475569",
                          borderRadius: "10px",
                          color: "#ffffff"
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="predicted_sales"
                        stroke="#38bdf8"
                        strokeWidth={3}
                        dot={{ r: 5, fill: "#38bdf8" }}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <button
                  className="primary-btn"
                  onClick={handleExportForecast}
                  style={{ marginBottom: "20px" }}
                >
                  Download Forecast CSV
                </button>

                <h3>Forecast Details</h3>

                {predictionData.predictions.map((item, index) => (
                  <p key={index}>
                    {item.day}: ₹{item.predicted_sales.toLocaleString("en-IN")}
                  </p>
                ))}

              </div>
            )}

            {uploadError && <p>{uploadError}</p>}
          </div>

        ) : activePage === "AI Business Insights" ? (

          <div className="placeholder-page">
            <Sparkles size={40} />

            <h2>AI Business Insights</h2>

            <p>
              Discover business trends, risks and recommendations
              using your local AI model.
            </p>

            <button
              className="primary-btn"
              onClick={handleGenerateInsights}
              disabled={insightsLoading || !selectedFile}
            >
              {insightsLoading
                ? "Analyzing Business Data..."
                : "Generate AI Insights"}
            </button>

            {!selectedFile && (
              <p>Please upload a dataset first from Upload Dataset.</p>
            )}

            {insightsData && (
              <div
                className="forecast-results"
                style={{
                  width: "100%",
                  maxWidth: "1000px",
                  marginTop: "30px",
                  textAlign: "left",
                  whiteSpace: "pre-wrap",
                  lineHeight: "1.8",
                  boxSizing: "border-box"
                }}
              >
                <h3>AI Business Analysis</h3>

                <p>Model: {insightsData.model}</p>

                <div>{insightsData.insights}</div>
              </div>
            )}

            {uploadError && <p>{uploadError}</p>}
          </div>

        ) : (

          /* REPORTS AND SETTINGS */
          <div className="placeholder-page">

            {activePage === "Reports" ? (
              <>
                <FileBarChart size={40} />

                <h2>Business Reports</h2>

                <p>View your business performance summary.</p>

                <button
                  className="primary-btn"
                  onClick={() => {
                    setReportGenerated(false);
                    handleAnalytics(true);
                  }}
                  disabled={analyticsLoading || !selectedFile}
                >
                  {analyticsLoading
                    ? "Generating Report..."
                    : "Generate Report"}
                </button>

                {!selectedFile && (
                  <p>Please upload a dataset first.</p>
                )}

                {reportGenerated && analyticsData && (
                  <div className="forecast-results">

                    <h3>Business Performance Report</h3>

                    <button
                      className="primary-btn"
                      onClick={() => {
                        const report = `
NEXORA AI - BUSINESS PERFORMANCE REPORT

Total Rows: ${analyticsData.total_rows}
Total Columns: ${analyticsData.total_columns}
Total Sales: ₹${analyticsData.total_sales}
Average Sales: ₹${Number(analyticsData.average_sales || 0).toFixed(2)}

SALES BY PRODUCT
${Object.entries(analyticsData.sales_by_product || {})
  .map(([product, sales]) => `${product}: ₹${sales}`)
  .join("\n")}

SALES BY REGION
${Object.entries(analyticsData.sales_by_region || {})
  .map(([region, sales]) => `${region}: ₹${sales}`)
  .join("\n")}
`;

                        const blob = new Blob([report], {
                          type: "text/plain"
                        });

                        const link = document.createElement("a");
                        link.href = URL.createObjectURL(blob);
                        link.download = "Nexora_Business_Report.txt";
                        link.click();

                        URL.revokeObjectURL(link.href);
                      }}
                    >
                      Download Report
                    </button>

                    <p>Total Rows: {analyticsData.total_rows}</p>
                    <p>Total Columns: {analyticsData.total_columns}</p>
                    <p>Total Sales: ₹{analyticsData.total_sales}</p>
                    <p>
                      Average Sales: ₹
                      {Number(analyticsData.average_sales || 0).toFixed(2)}
                    </p>

                    <h3>Sales by Product</h3>

                    {Object.entries(analyticsData.sales_by_product || {}).map(
                      ([product, sales]) => (
                        <p key={product}>
                          {product}: ₹{sales}
                        </p>
                      )
                    )}

                    <h3>Sales by Region</h3>

                    {Object.entries(analyticsData.sales_by_region || {}).map(
                      ([region, sales]) => (
                        <p key={region}>
                          {region}: ₹{sales}
                        </p>
                      )
                    )}

                  </div>
                )}
              </>

            ) : activePage === "Settings" ? (
              <>
                <Settings size={40} />

                <h2>Settings</h2>

                <p>Backend Connection: Connected</p>
                <p>Backend URL: http://127.0.0.1:8000</p>

                <button
                  className="primary-btn"
                  onClick={async () => {
                    try {
                      const response = await axios.get(
                        "http://127.0.0.1:8000/api/health"
                      );

                      alert(
                        response.data.status === "healthy"
                          ? "Backend Connected Successfully!"
                          : "Backend Disconnected"
                      );
                    } catch {
                      alert("Backend Disconnected");
                    }
                  }}
                >
                  Test Backend Connection
                </button>

                <p>Nexora AI Application Settings</p>
                <p>Application: Nexora AI</p>
                <p>Backend: FastAPI</p>
                <p>Frontend: React + Vite</p>
                <p>AI Model: Qwen3-0.6B (Local)</p>
                <p>Status: Ready</p>
              </>

            ) : (
              <>
                <Sparkles size={40} />
                <h2>{activePage}</h2>
                <p>This module will be developed in the next phase.</p>
              </>
            )}

          </div>
        )}

      </main>

    </div>
  );
}

export default App;