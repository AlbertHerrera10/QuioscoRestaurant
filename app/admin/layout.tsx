import ToastNotification from "@/components/ui/ToastNotification";

export default async function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            {children}
            <ToastNotification />
        </>
    )
}