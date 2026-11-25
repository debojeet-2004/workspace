import React, { Fragment } from 'react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BreadcrumbHelperProps {
  breadcrumbItems: {
    name: string;
    href: string;
  }[],
  triggerNeeded?: boolean;
  className?: string;
}

function BreadcrumbHelper({
  breadcrumbItems,
  triggerNeeded = false,
  className,
}: BreadcrumbHelperProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
        {triggerNeeded && (
          <>
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 ml-0 h-4" />
          </>
        )}
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbItems.map((item, index) => {
              const isLast = index === breadcrumbItems.length - 1;
              return (
                <Fragment key={index}>
                  {index > 0 && <ChevronRight className="h-4 w-4" />}
                  <BreadcrumbItem
                    key={index}
                    data-umami-event={`breadcrumb-${item.name}-button`}
                  >
                    {isLast ? (
                      <BreadcrumbPage className="truncate font-medium">
                        {item.name}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink render={<Link href={item.href} />}>
                        {item.name}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
  );
}

export default BreadcrumbHelper;
