import "@mana/tokens/css";
import "@mana/styles";
import "@mana/blocks/css";
import { mount } from "svelte";
import App from "./App.svelte";
import Parity from "./Parity.svelte";

const params = new URLSearchParams(location.search);
mount(params.has("case") ? Parity : App, { target: document.getElementById("app")!, props: params.has("case") ? { name: params.get("case")! } : {} });
