"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Heart, Users, Printer, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Guest = {
  id: string;
  name: string;
  partySize: number;
  inviteCode: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  checkedIn: boolean;
};

type QRMap = Record<string, string>;

export default function BulkPrintCards({
  guests,
  pendingOnly,
}: {
  guests: Guest[];
  pendingOnly: boolean;
}) {
  const [qrMap, setQrMap] = useState<QRMap>({});
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (guests.length === 0) {
      setReady(true);
      return;
    }

    async function generateAll() {
      const map: QRMap = {};
      for (let i = 0; i < guests.length; i++) {
        const guest = guests[i];
        map[guest.id] = await QRCode.toDataURL(guest.inviteCode, {
          width: 180,
          margin: 2,
          color: {
            dark: "#1A1A1A",
            light: "#F5F5F5",
          },
          errorCorrectionLevel: "H",
        });
        setProgress(Math.round(((i + 1) / guests.length) * 100));
      }
      setQrMap(map);
      setReady(true);
    }
    generateAll();
  }, [guests]);

  useEffect(() => {
    if (ready && guests.length > 0) {
      setTimeout(() => window.print(), 500);
    }
  }, [ready, guests.length]);

  const partyLabel = (size: number) =>
    size === 1
      ? "Solo"
      : size === 2
        ? "2 Guests (+1)"
        : `${size} Guests (Family)`;

        return (
            <>
            <style>{`
              @media print {
                .no-print { display: none !important; }
                body { margin: 0; background: white; }
                .print-card {
                  width: 148mm;
                  min-height: 210mm;
                  page-break-after: always;
                  break-after: page;
                  margin: 0 auto;
                }
                .print-card:last-child {
                  page-break-after: avoid;
                  break-after: avoid;
                }
              }
      
              @media screen {
                body { background: #f4f4f5; }
                .print-card {
                  width: 148mm;
                  min-height: 210mm;
                  margin: 0 auto 2rem auto;
                }
              }
            `}</style>
      
            {/* Toolbar — hidden on print */}
            <div className="no-print sticky top-0 z-10 bg-background border-b px-6 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <div>
                  <p className="font-semibold text-sm">
                    Bulk Print — {guests.length} invite
                    {guests.length !== 1 ? "s" : ""}
                    {pendingOnly && " (pending only)"}
                  </p>
                  {!ready && (
                    <p className="text-xs text-muted-foreground">
                      Generating QR codes... {progress}%
                    </p>
                  )}
                </div>
              </div>
      
              <Button
                onClick={() => window.print()}
                disabled={!ready}
                size="sm"
              >
                {!ready ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {progress}%
                  </>
                ) : (
                  <>
                    <Printer className="h-4 w-4 mr-2" />
                    Print All
                  </>
                )}
              </Button>
            </div>
      
            {/* Cards */}
            <div className="py-8">
              {guests.length === 0 ? (
                <div className="text-center py-24 text-muted-foreground no-print">
                  <Printer className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p className="font-medium">No guests to print</p>
                  <p className="text-sm mt-1">
                    {pendingOnly
                      ? "All guests have already been checked in"
                      : "Add guests first"}
                  </p>
                </div>
              ) : (
                guests.map((guest) => (
                  <div
                    key={guest.id}
                    className="print-card bg-white shadow-md rounded-xl overflow-hidden flex flex-col"
                  >
                    {/* Header band */}
                    <div className="bg-rose-500 px-8 py-5 text-white text-center">
                      <div className="flex items-center justify-center gap-2 mb-0.5">
                        <Heart className="h-4 w-4 fill-white" />
                        <span className="text-xs font-medium uppercase tracking-widest opacity-90">
                          Wedding Invitation
                        </span>
                        <Heart className="h-4 w-4 fill-white" />
                      </div>
                      <p className="text-xs opacity-70 mt-1">
                        Please present this card at the entrance
                      </p>
                    </div>
      
                    {/* Guest name */}
                    <div className="px-8 pt-6 pb-4 text-center border-b">
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">
                        This invitation is reserved for
                      </p>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {guest.name}
                      </h2>
                      <div className="flex items-center justify-center gap-2 mt-2 text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span className="text-sm">{partyLabel(guest.partySize)}</span>
                      </div>
                    </div>
      
                    {/* QR + Code */}
                    <div className="flex flex-col items-center px-8 py-6 gap-4 flex-1">
                      {qrMap[guest.id] ? (
                        <img
                          src={qrMap[guest.id]}
                          alt={`QR for ${guest.name}`}
                          width={160}
                          height={160}
                          className="rounded-lg border"
                        />
                      ) : (
                        <div className="w-[160px] h-[160px] bg-muted rounded-lg animate-pulse" />
                      )}
      
                      <div className="text-center space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-widest">
                          Invite Code
                        </p>
                        <p className="text-2xl font-mono font-bold tracking-widest text-gray-900">
                          {guest.inviteCode}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Scan QR or provide this code at the gate
                        </p>
                      </div>
      
                      {guest.notes && (
                        <div className="w-full bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-center">
                          <p className="text-xs text-amber-700 font-medium">Note</p>
                          <p className="text-sm text-amber-800 mt-0.5">
                            {guest.notes}
                          </p>
                        </div>
                      )}
                    </div>
      
                    {/* Footer */}
                    <div className="px-8 py-3 bg-muted/30 border-t text-center">
                      <p className="text-xs text-muted-foreground">
                        This invitation is personal and non-transferable
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )
}
