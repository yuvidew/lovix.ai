"use client";

import { Button } from "@/components/ui/button";
import { useSuspenseGetProjects } from "../hooks/use-projects";
import { useProjectsParams } from "../hooks/use-projects-params";



export const ProjectPagination = () => {
    const { data, isFetching } = useSuspenseGetProjects();
    const [params, setParams] = useProjectsParams();

    const page = data.pagination.page;
    const totalPages = data.pagination.totalPages;

    const onPageChange = (newPage: number) => {
        setParams({ ...params, page: newPage });
    };

    return (
        <div className='flex items-center justify-between gap-x-2'>
            <div className=' flex-1 text-sm text-muted-foreground'>
                Page {page} of {totalPages || 1}
            </div>

            <div className=' flex items-center justify-end space-x-2'>
                <Button
                    disabled = {page === 1 || isFetching}
                    variant={"outline"}
                    size={"sm"}
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                >
                    Previous
                </Button>
                <Button
                    disabled = {page === totalPages || totalPages === 0 || isFetching}
                    variant={"outline"}
                    size={"sm"}
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};
