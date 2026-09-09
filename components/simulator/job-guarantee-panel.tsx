"use client";
import React from "react";
import { JobGuaranteePanelRender } from "@/lib/simulator/job-guarantee-panel-render";
import type { JobGuaranteeParams } from "@/lib/simulator/job-guarantee";
export function JobGuaranteePanel({ params, onChange }: { params: JobGuaranteeParams; onChange: (p: JobGuaranteeParams) => void }) { return React.createElement(JobGuaranteePanelRender, { params, onChange }); }