import React from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ReviewDetail from "./pages/ReviewDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/reviews/:id" element={<ReviewDetail />} />
    </Routes>
  );
}
