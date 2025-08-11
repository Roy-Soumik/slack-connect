export class SchedulerService {
  private static instance: SchedulerService;
  private isRunning = false;

  public static getInstance(): SchedulerService {
    if (!SchedulerService.instance) {
      SchedulerService.instance = new SchedulerService();
    }
    return SchedulerService.instance;
  }

  public start() {
    if (this.isRunning) return;
    
    console.log('Scheduler service started');
    this.isRunning = true;
  }

  public stop() {
    this.isRunning = false;
    console.log('Scheduler service stopped');
  }
}
