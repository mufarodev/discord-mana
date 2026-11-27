import type { HTMLInputAttributes } from "svelte/elements";
interface Props extends Omit<HTMLInputAttributes, "size" | "value" | "oninput"> {
    value?: string;
    size?: "sm" | "md";
    oninput?: (value: string) => void;
    onclear?: () => void;
}
declare const SearchBar: import("svelte").Component<Props, {}, "value">;
type SearchBar = ReturnType<typeof SearchBar>;
export default SearchBar;
