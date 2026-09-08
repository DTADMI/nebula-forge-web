"use client";
import React from "react";
import { IrpPanelRender } from "@/lib/simulator/irp-panel-render";
export function IrpPanel({ params, onChange }: { params: any; onChange: any }) { return React.createElement(IrpPanelRender, { params, onChange }); }