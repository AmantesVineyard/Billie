// Re-export JarvisChat under the Billie name. This allows the rest of the
// application to import `BillieChat` instead of `JarvisChat` while
// preserving the original component implementation. All functionality
// remains identical; only the import name changes.
export { default } from "./JarvisChat";