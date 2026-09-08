"use client";
import React from "react";
import { JobGuaranteePanelRender } from "@/lib/simulator/job-guarantee-panel-render";
export function JobGuaranteePanel({ params, onChange }: { params: any; onChange: any }) { return React.createElement(JobGuaranteePanelRender, { params, onChange }); }