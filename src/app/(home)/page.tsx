"use client"

import { HomeView } from "@/features/home/_components/home-view";
import prisma from "@/lib/db";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";

export default  function Home() {
  const trpc = useTRPC();

  const {data: users} = useQuery(trpc.hello.queryOptions({ text: 'world' }));

  console.log("users" , users);

  return (
    <div>
      hello
    </div>
  );
}
