'use client'

import cn from 'classnames'
import {
  Button,
  CalendarCell,
  type CalendarCellProps,
  CalendarGrid,
  CalendarGridBody,
  type CalendarGridBodyProps,
  CalendarGridHeader,
  type CalendarGridHeaderProps,
  type CalendarGridProps,
  CalendarHeaderCell,
  type CalendarHeaderCellProps,
  CalendarMonthPicker,
  CalendarYearPicker,
  Heading,
} from 'react-aria-components'

import { Select, SelectItem } from '@/components/Form/Select'
import { ChevronBackwardIcon, ChevronForwardIcon } from '@/components/icons'
import { Typography } from '@/components/Typography'

import calendarStyles from './Calendar.module.css'

interface CalendarContentProps {
  /** Props forwarded to the root `CalendarGrid` component, excluding `children`. */
  calendarGridProps?: Omit<CalendarGridProps, 'children'>

  /** Props forwarded to the `CalendarGridBody` component, excluding `children`. */
  calendarGridBodyProps?: Omit<CalendarGridBodyProps, 'children'>

  /** Props forwarded to the `CalendarGridHeader` component, excluding `children`. */
  calendarGridHeaderProps?: Omit<CalendarGridHeaderProps, 'children'>

  /** Props forwarded to individual `CalendarHeaderCell` components (days of the week), excluding `children`. */
  calendarHeaderCellProps?: Omit<CalendarHeaderCellProps, 'children'>

  /** Props forwarded to individual `CalendarCell` components (day numbers), excluding `children` and `date`. */
  calendarCellProps?: Omit<CalendarCellProps, 'children' | 'date'>
}

interface CalendarContentInternalProps extends CalendarContentProps {
  /** Replaces the month and year heading with month and year selects. */
  yearNavigation?: boolean
}

const CalendarContent = ({
  calendarGridProps,
  calendarGridBodyProps,
  calendarGridHeaderProps,
  calendarHeaderCellProps,
  calendarCellProps,
  yearNavigation = false,
}: CalendarContentInternalProps) => (
  <>
    <header className={calendarStyles.header}>
      <Button slot="previous" className={calendarStyles['nav-button']}>
        <ChevronBackwardIcon aria-hidden size={24} />
      </Button>
      {yearNavigation ? (
        <div className={calendarStyles['month-year-pickers']}>
          <CalendarMonthPicker format="short">
            {({ items: months, ...monthSelectProps }) => (
              <Select
                {...monthSelectProps}
                size="small"
                className={calendarStyles['month-picker']}
              >
                {months.map((month) => (
                  <SelectItem key={month.id} id={month.id}>
                    {month.formatted}
                  </SelectItem>
                ))}
              </Select>
            )}
          </CalendarMonthPicker>
          <CalendarYearPicker visibleYears={200}>
            {({ items: years, ...yearSelectProps }) => (
              <Select
                {...yearSelectProps}
                size="small"
                className={calendarStyles['year-picker']}
              >
                {years.map((year) => (
                  <SelectItem key={year.id} id={year.id}>
                    {year.formatted}
                  </SelectItem>
                ))}
              </Select>
            )}
          </CalendarYearPicker>
        </div>
      ) : (
        <Heading className={calendarStyles.heading} />
      )}
      <Button slot="next" className={calendarStyles['nav-button']}>
        <ChevronForwardIcon aria-hidden size={24} />
      </Button>
    </header>
    <CalendarGrid
      {...calendarGridProps}
      className={cn(calendarStyles.grid, calendarGridProps?.className)}
    >
      <CalendarGridHeader
        {...calendarGridHeaderProps}
        className={cn(
          calendarStyles['grid-header'],
          calendarGridHeaderProps?.className,
        )}
      >
        {(day) => (
          <CalendarHeaderCell
            {...calendarHeaderCellProps}
            className={cn(
              calendarStyles['header-cell'],
              calendarHeaderCellProps?.className,
            )}
          >
            <Typography
              element="p"
              textStyle="captionSm"
              textColor="contentSecondary"
            >
              {day}
            </Typography>
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody
        {...calendarGridBodyProps}
        className={cn(
          calendarStyles['grid-body'],
          calendarGridBodyProps?.className,
        )}
      >
        {(date) => (
          <CalendarCell
            {...calendarCellProps}
            date={date}
            className={cn(calendarStyles.cell, calendarCellProps?.className)}
          >
            {({ formattedDate, isOutsideMonth }) => (
              <Typography
                element="p"
                textStyle="captionSm"
                textColor={
                  isOutsideMonth ? 'contentSecondary' : 'contentPrimary'
                }
              >
                {formattedDate}
              </Typography>
            )}
          </CalendarCell>
        )}
      </CalendarGridBody>
    </CalendarGrid>
  </>
)

export { CalendarContent, type CalendarContentProps }
