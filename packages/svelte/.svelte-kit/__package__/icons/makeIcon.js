import ManaIcon from "./ManaIcon.svelte";
export const ICON_SIZES = {
    xxs: 12,
    xs: 16,
    sm: 18,
    md: 24,
    lg: 32,
};
export function makeIcon(els) {
    const fn = (anchorOrPayload, props = {}) => {
        const wrapped = new Proxy(props, {
            get(target, key, receiver) {
                if (key === "els")
                    return els;
                return Reflect.get(target, key, receiver);
            },
            has(target, key) {
                if (key === "els")
                    return true;
                return Reflect.has(target, key);
            },
            ownKeys(target) {
                const keys = Reflect.ownKeys(target);
                return keys.includes("els") ? keys : [...keys, "els"];
            },
            getOwnPropertyDescriptor(target, key) {
                if (key === "els") {
                    return { configurable: true, enumerable: true, value: els };
                }
                return Reflect.getOwnPropertyDescriptor(target, key);
            },
        });
        return ManaIcon(anchorOrPayload, wrapped);
    };
    return fn;
}
