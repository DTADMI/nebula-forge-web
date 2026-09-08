"use client";
import React from "react";
import { IurPanelRender } from "@/lib/simulator/iur-panel-render";
export function IurPanel({ params, onChange }: { params: any; onChange: any }) { return React.createElement(IurPanelRender, { params, onChange }); }