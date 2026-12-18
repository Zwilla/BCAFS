// Prüft, ob eine Lease noch gilt (Beispiel für die Schreibmaschine)
function leaseGilt (lease, hoehe) {
  if (lease === null) return false
  if (hoehe >= lease.ende) return false
  return lease.status === "aktiv" && lease.besitzer !== "gelöscht"
}
