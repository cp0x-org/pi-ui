import {useState} from "react";
import {
  Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  FormControl, FormControlLabel, InputLabel, MenuItem, Select, Switch, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Tooltip, Paper,
} from "@mui/material";
import {ThemeProvider} from "@mui/material/styles";
import {createPiTheme} from "../src/mui";
import s from "./Preview.module.css";

const theme = createPiTheme();

const statuses = {
  primary: "In progress",
  success: "Ready",
  default: "Paused",
  warning: "Review",
  error: "Failed",
} as const;

const positions = {
  vaults: [
    {name: "USDC Savings", rate: "4.82%", status: "success"},
    {name: "ETH Reserve", rate: "3.12%", status: "primary"},
    {name: "DAI Savings", rate: "3.75%", status: "default"},
  ],
  markets: [
    {name: "USDC / ETH", rate: "5.21%", status: "success"},
    {name: "USDC / BTC", rate: "4.36%", status: "warning"},
    {name: "DAI / ETH", rate: "2.98%", status: "error"},
  ],
} as const;

export function MuiPreview() {
  const [network, setNetwork] = useState("Ethereum");
  const [recipient, setRecipient] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [view, setView] = useState<keyof typeof positions>("vaults");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  function reset() {
    setNetwork("Ethereum");
    setRecipient("");
    setNotifications(true);
    setView("vaults");
    setConfirmed(false);
  }

  return (
    <ThemeProvider theme={theme}>
      <div className={s.row}>
        <Button variant="contained" onClick={() => setDialogOpen(true)}>Review transfer</Button>
        <Button variant="outlined" onClick={reset}>Reset</Button>
        <Tooltip title="Estimated at confirmation" describeChild>
          <Button variant="text">Network fee</Button>
        </Tooltip>
      </div>

      <div className={`${s.row} ${s.fieldRow}`}>
        <TextField label="Recipient" value={recipient} onChange={(event) => setRecipient(event.target.value)} />
        <TextField label="Amount" defaultValue="250.00" focused />
        <TextField label="Address" defaultValue="0x71C7" error helperText="Enter a full address" />
      </div>

      <div className={s.row}>
        <FormControl sx={{minWidth: 160}}>
          <InputLabel id="mui-network-label">Network</InputLabel>
          <Select
            labelId="mui-network-label"
            label="Network"
            value={network}
            onChange={(event) => setNetwork(event.target.value)}
          >
            <MenuItem value="Ethereum">Ethereum</MenuItem>
            <MenuItem value="Base">Base</MenuItem>
            <MenuItem value="Arbitrum">Arbitrum</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel
          sx={{m: 0, gap: 1}}
          control={<Switch checked={notifications} onChange={(_, checked) => setNotifications(checked)} />}
          label="Notifications"
        />
      </div>

      <Tabs value={view} onChange={(_, value: keyof typeof positions) => setView(value)} aria-label="Positions">
        <Tab value="vaults" label="Vaults" id="mui-tab-vaults" aria-controls="mui-positions" />
        <Tab value="markets" label="Markets" id="mui-tab-markets" aria-controls="mui-positions" />
      </Tabs>

      <div role="tabpanel" id="mui-positions" aria-labelledby={`mui-tab-${view}`}>
        <TableContainer component={Paper}>
          <Table aria-label={view === "vaults" ? "Vaults" : "Markets"}>
            <TableHead>
              <TableRow>
                <TableCell>Position</TableCell>
                <TableCell align="right">APY</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {positions[view].map(({name, rate, status}) => (
                <TableRow key={name} hover>
                  <TableCell component="th" scope="row">{name}</TableCell>
                  <TableCell align="right">{rate}</TableCell>
                  <TableCell><Chip label={statuses[status]} color={status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      <div className={s.row}>
        {(Object.keys(statuses) as (keyof typeof statuses)[]).map((color) => (
          <Chip key={color} label={statuses[color]} color={color} />
        ))}
      </div>

      <Alert severity={confirmed ? "success" : "info"}>
        {confirmed ? "Transfer confirmed in the preview." : "Review the transfer before confirming."}
      </Alert>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} aria-labelledby="mui-dialog-title">
        <DialogTitle id="mui-dialog-title">Review transfer</DialogTitle>
        <DialogContent>
          <DialogContentText>Network · {network}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => {
            setConfirmed(true);
            setDialogOpen(false);
          }}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}
